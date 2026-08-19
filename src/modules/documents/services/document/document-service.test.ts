import { describe, expect, it, vi } from 'vitest';

import type { Prisma } from '@/generated/prisma';
import type { DocumentRepository } from '@/modules/documents/repositories/document/document-repository';
import {
  buildClient,
  buildDoc,
  createDocumentInput,
} from '@/modules/documents/services/document/document-service.fixtures';
import {
  DocumentConflictError,
  DocumentNotFoundError,
  DocumentValidationError,
} from '@/modules/documents/services/document/document-errors';
import {
  DocumentService,
  type DocumentClientLookup,
} from '@/modules/documents/services/document/document-service';

describe('DocumentService', () => {
  it('create does NOT assign a number — number stays null until issuance', async () => {
    const repo = {
      createWithChildren: vi.fn().mockResolvedValue(buildDoc()),
    } as unknown as DocumentRepository;
    const clients = {
      findAliveById: vi.fn().mockResolvedValue(buildClient()),
    } satisfies DocumentClientLookup;
    const service = new DocumentService(repo, clients);

    const dto = await service.create('user_1', createDocumentInput);
    expect(dto.number).toBeNull();
    const payload = vi.mocked(repo.createWithChildren).mock.calls[0]![0];
    expect(payload).not.toHaveProperty('number');
    expect(payload.status).toBe('draft');
    expect(payload.total).toBe(1_190_000);
  });

  it('update rejects non-draft', async () => {
    const repo = {
      findAliveById: vi.fn().mockResolvedValue(buildDoc({ status: 'sent' })),
    } as unknown as DocumentRepository;
    const service = new DocumentService(repo, { findAliveById: vi.fn() });
    await expect(
      service.update('user_1', 'doc_1', { title: 'Nuevo' }),
    ).rejects.toBeInstanceOf(DocumentConflictError);
  });

  it('update allows draft content changes', async () => {
    const repo = {
      findAliveById: vi.fn().mockResolvedValue(buildDoc({ status: 'draft' })),
      updateDraftReplaceChildren: vi
        .fn()
        .mockResolvedValue(buildDoc({ title: 'Actualizado' })),
    } as unknown as DocumentRepository;
    const service = new DocumentService(repo, { findAliveById: vi.fn() });
    const dto = await service.update('user_1', 'doc_1', {
      title: 'Actualizado',
    });
    expect(dto.title).toBe('Actualizado');
    expect(repo.updateDraftReplaceChildren).toHaveBeenCalledWith(
      'doc_1',
      expect.objectContaining({ title: 'Actualizado' }),
    );
  });

  it('transitionStatus rejects issuance targets — those go through issueDocument()', async () => {
    const repo = {
      findAliveById: vi.fn().mockResolvedValue(buildDoc({ status: 'draft' })),
    } as unknown as DocumentRepository;
    const service = new DocumentService(repo, { findAliveById: vi.fn() });
    await expect(
      service.transitionStatus('user_1', 'doc_1', 'sent'),
    ).rejects.toBeInstanceOf(DocumentConflictError);
  });

  it('transitionStatus allows sent -> accepted and records a quote.accepted event', async () => {
    const txRepo = { update: vi.fn().mockResolvedValue(buildDoc({ status: 'accepted' })) };
    const fakeTx = {
      domainEvent: { create: vi.fn().mockResolvedValue({}) },
    } as unknown as Prisma.TransactionClient;
    const repo = {
      findAliveById: vi.fn().mockResolvedValue(buildDoc({ status: 'sent', type: 'quote' })),
      runInTransaction: vi.fn(async (fn) => fn(txRepo, fakeTx)),
    } as unknown as DocumentRepository;
    const service = new DocumentService(repo, { findAliveById: vi.fn() });
    const dto = await service.transitionStatus('user_1', 'doc_1', 'accepted');
    expect(dto.status).toBe('accepted');
    expect(txRepo.update).toHaveBeenCalledWith('doc_1', { status: 'accepted' });
    expect(fakeTx.domainEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ type: 'quote.accepted' }),
      }),
    );
  });

  it('softDelete rejects non-draft and allows drafts', async () => {
    const rejectRepo = {
      findAliveById: vi.fn().mockResolvedValue(buildDoc({ status: 'sent' })),
    } as unknown as DocumentRepository;
    const rejectService = new DocumentService(rejectRepo, {
      findAliveById: vi.fn(),
    });
    await expect(
      rejectService.softDelete('user_1', 'doc_1'),
    ).rejects.toBeInstanceOf(DocumentValidationError);

    const allowRepo = {
      findAliveById: vi.fn().mockResolvedValue(buildDoc({ status: 'draft' })),
      softDelete: vi.fn().mockResolvedValue(
        buildDoc({ deletedAt: new Date('2026-08-12T12:00:00.000Z') }),
      ),
    } as unknown as DocumentRepository;
    const allowService = new DocumentService(allowRepo, {
      findAliveById: vi.fn(),
    });
    const dto = await allowService.softDelete('user_1', 'doc_1');
    expect(dto.deletedAt).toBeTruthy();
  });

  it('createVersion links parent, increments version and stays unnumbered', async () => {
    const repo = {
      findAliveById: vi
        .fn()
        .mockResolvedValue(buildDoc({ status: 'sent', number: 7, version: 1 })),
      createWithChildren: vi.fn().mockResolvedValue(
        buildDoc({
          id: 'doc_2',
          status: 'draft',
          number: null,
          version: 2,
          parentDocumentId: 'doc_1',
        }),
      ),
    } as unknown as DocumentRepository;
    const service = new DocumentService(repo, { findAliveById: vi.fn() });
    const dto = await service.createVersion('user_1', 'doc_1');
    expect(dto).toMatchObject({
      number: null,
      version: 2,
      parentDocumentId: 'doc_1',
      status: 'draft',
    });
    const payload = vi.mocked(repo.createWithChildren).mock.calls[0]![0];
    expect(payload).not.toHaveProperty('number');
    expect(payload.parentDocumentId).toBe('doc_1');
  });

  it('createVersion rejects versioning a draft', async () => {
    const repo = {
      findAliveById: vi.fn().mockResolvedValue(buildDoc({ status: 'draft' })),
    } as unknown as DocumentRepository;
    const service = new DocumentService(repo, { findAliveById: vi.fn() });
    await expect(
      service.createVersion('user_1', 'doc_1'),
    ).rejects.toBeInstanceOf(DocumentConflictError);
  });

  it('duplicate creates a new unnumbered draft via create', async () => {
    const repo = {
      findAliveById: vi
        .fn()
        .mockResolvedValue(buildDoc({ status: 'sent', number: 3 })),
      createWithChildren: vi
        .fn()
        .mockResolvedValue(
          buildDoc({ id: 'doc_copy', status: 'draft', number: null }),
        ),
    } as unknown as DocumentRepository;
    const service = new DocumentService(repo, {
      findAliveById: vi.fn().mockResolvedValue(buildClient()),
    });
    const dto = await service.duplicate('user_1', 'doc_1');
    expect(dto).toMatchObject({ status: 'draft', number: null });
    const payload = vi.mocked(repo.createWithChildren).mock.calls[0]![0];
    expect(payload.version).toBe(1);
    expect(payload.parentDocumentId).toBeUndefined();
  });

  it('get throws DocumentNotFoundError for foreign/missing owner', async () => {
    const repo = {
      findAliveById: vi.fn().mockResolvedValue(null),
    } as unknown as DocumentRepository;
    const service = new DocumentService(repo, { findAliveById: vi.fn() });
    await expect(service.get('user_1', 'doc_x')).rejects.toBeInstanceOf(
      DocumentNotFoundError,
    );
  });
});
