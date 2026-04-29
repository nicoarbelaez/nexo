type Props = {
  name: string;
  id: string;
  imageUrl?: string;
  note?: string;
};

export function SignatureBlock({ name, id, imageUrl, note }: Props) {
  return (
    <div className="mx-auto w-64 text-center">
      {imageUrl && (
        <img
          src={imageUrl}
          alt="Firma"
          className="mx-auto h-20"
          style={{ marginBottom: '-15px', position: 'relative', zIndex: 10 }}
        />
      )}

      <div className="w-full border-t border-slate-400 pt-2">
        <p className="text-sm font-bold text-slate-900">{name}</p>
        <p className="text-xs text-slate-500">{id}</p>

        {note && (
          <p className="text-brand-600 mt-1 text-[9px] leading-snug font-bold tracking-tight text-pretty uppercase">
            {note}
          </p>
        )}
      </div>
    </div>
  );
}
