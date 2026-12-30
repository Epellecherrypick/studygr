export default function Atom({x,y,r,el,label,charge,delta,opacity=1}) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <circle r={r} fill={el.color} />
      <circle r={r} fill="url(#shine)" />
      <text className="sym" dy=".35em" fontSize={(label?.length > 3 ? .7 : .85)*r}>{label ?? el.s}</text>
      {charge && <text className="charge" x={r*.9} y={-r*.8}>{charge}</text>}
      {delta && <text className="delta" y={r+18}>{delta}</text>}
    </g>
  );
}
