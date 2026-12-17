export default function Placeholder({ title }: { title: string }) {
  return (
    <>
      <h1 className="font-serif text-4xl font-bold">{title}</h1>
      <p className="mt-2 text-muted">We will build this page in a later phase.</p>
    </>
  );
}