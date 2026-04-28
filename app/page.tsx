"use client";

export default function Home() {
  const generate = async () => {
    const res = await fetch("/api/pdf", {
      method: "POST",
      body: JSON.stringify({
        client: "DANYS TORTAS",
        items: [
          { name: "Desarrollo", price: 3000000 },
          { name: "IA", price: 115000 },
        ],
        total: 3115000,
      }),
    });

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    window.open(url);
  };

  return (
    <div style={{ padding: 40 }}>
      <button onClick={generate}>Generar PDF</button>
      <p>Ir a /preview para ver preview</p>
    </div>
  );
}
