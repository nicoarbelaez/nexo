'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import { Badge } from '@/components/reui/badge';
import { Button } from '@/components/ui/button';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Frame, FrameHeader, FrameTitle } from '@/components/reui/frame';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { IssuerFormSheet } from '@/modules/issuers/components/issuer-form/issuer-form-sheet';
import { fetchIssuers, issuersQueryKeys, type Issuer } from '@/modules/issuers/lib/issuers-api';

export function IssuersListView() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingIssuer, setEditingIssuer] = useState<Issuer | null>(null);

  const { data: issuers, isLoading } = useQuery({
    queryKey: issuersQueryKeys.list(),
    queryFn: fetchIssuers,
  });

  function openCreate() {
    setEditingIssuer(null);
    setSheetOpen(true);
  }

  function openEdit(issuer: Issuer) {
    setEditingIssuer(issuer);
    setSheetOpen(true);
  }

  return (
    <>
      <Frame className="bg-card" spacing="sm">
        <FrameHeader>
          <div className="flex items-center justify-between gap-3">
            <FrameTitle>Emisores</FrameTitle>
            <Button type="button" onClick={openCreate}>
              + Nuevo emisor
            </Button>
          </div>
        </FrameHeader>

        {!isLoading && issuers && issuers.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon" />
              <EmptyTitle>Sin emisores todavía</EmptyTitle>
              <EmptyDescription>
                Crea el primer emisor para poder facturar y cotizar.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Razón social</TableHead>
                <TableHead>Identificación</TableHead>
                <TableHead>Moneda</TableHead>
                <TableHead>Por defecto</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(issuers ?? []).map((issuer) => (
                <TableRow key={issuer.id}>
                  <TableCell className="font-medium">{issuer.legalName}</TableCell>
                  <TableCell className="font-mono tabular-nums text-muted-foreground">
                    {issuer.taxIdType.toUpperCase()} {issuer.taxIdNumber}
                    {issuer.taxIdDv ? `-${issuer.taxIdDv}` : ''}
                  </TableCell>
                  <TableCell>{issuer.defaultCurrencyCode}</TableCell>
                  <TableCell>
                    {issuer.isDefault && <Badge>Por defecto</Badge>}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEdit(issuer)}
                    >
                      Editar
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Frame>

      <IssuerFormSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        mode={editingIssuer ? 'edit' : 'create'}
        issuer={editingIssuer}
      />
    </>
  );
}
