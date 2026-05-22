type PageHeaderProps = {
  index: string;
  title: string;
  description?: string;
};

export function PageHeader({ index, title, description }: PageHeaderProps) {
  return (
    <div className="page-header">
      <h1 className="page-title">
        <span className="page-index">{index}</span> {title}
      </h1>
      {description ? <p className="page-description">{description}</p> : null}
    </div>
  );
}
