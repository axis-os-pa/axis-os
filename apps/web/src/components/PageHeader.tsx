type PageHeaderProps = {
  description: string;
  title: string;
};

export function PageHeader({ description, title }: PageHeaderProps) {
  return (
    <section className="page-header">
      <h1>{title}</h1>
      <p>{description}</p>
    </section>
  );
}
