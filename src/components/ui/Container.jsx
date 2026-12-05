export default function Container({ as: Tag = 'div', className = '', children, ...rest }) {
  return (
    <Tag className={`mx-auto w-full max-w-6xl px-6 lg:px-8 min-[1536px]:max-w-[80rem] min-[1800px]:max-w-[88rem] ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
