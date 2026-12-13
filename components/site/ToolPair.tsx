import { inner, outer } from "@/components/orbit/tools";

export default function ToolPair({ names }: { names: string[] }) {
  return <div className="ed-pair">{names.map(name => {
    const tool = [...inner,...outer].find(item => item.name === name);
    return tool && <span key={name}>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="28" height="28" fill={tool.color}><path d={tool.d}/></svg>
      {name}
    </span>;
  })}</div>;
}
