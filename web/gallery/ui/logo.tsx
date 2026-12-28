import { publicPath } from '../mount'
export function Logo() {
  return <img src={publicPath('/fastui.svg')} alt="" width={26} height={26} className="shrink-0" />
}
