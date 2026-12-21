export const work={
  finish:"Внутренняя отделка и полки",stove:"Печь с дымоходом",terrace:"Терраса",wash:"Отдельная моечная",
  exit:"Выход из моечной на террасу",design:"Проектирование",assembly:"Монтаж на участке",foundation:"Подбор и устройство основания",
  delivery:"Доставка и разгрузка",water:"Подвод воды и слив",power:"Подвод электричества"
} as const;
export type Work=keyof typeof work;
export const walls={frame:"Каркас",square:"Брус",log:"Бревно"} as const;
export type Wall=keyof typeof walls;
export type Kit={wall:Wall;module:boolean;options:Record<Work,boolean>};
const ids=Object.keys(work) as Work[];
export function preset(full:boolean,wall:Wall="frame",module=false):Kit{
 const options=Object.fromEntries(ids.map(k=>[k,full&&["finish","stove","terrace","wash","exit","assembly","design"].includes(k)])) as Kit["options"];
 return {wall,module,options};
}
export function toggle(kit:Kit,id:Work):Kit{
 if(id==="exit"&&(!kit.options.wash||!kit.options.terrace))return kit;
 const options={...kit.options,[id]:!kit.options[id]};
 if(!options.terrace||!options.wash)options.exit=false;
 return {...kit,options};
}
export function pack(kit:Kit){
 for(const [full,label] of [[false,"Коробка"],[true,"Под ключ"]] as const){
  const example=preset(full);
  if(ids.every(k=>kit.options[k]===example.options[k]))return label;
 }
 return "Свой набор";
}
export function components(kit:Kit){
 return ["Изготовление коробки",...ids.filter(k=>kit.options[k]).map(k=>work[k])];
}
export function specification(kit:Kit){
 return ["Комплектация: "+pack(kit)+".","Стены: "+walls[kit.wall]+".","Поставка: "+(kit.module?"готовый модуль":"комплект деталей")+".","Состав запроса: "+components(kit).join("; ")+".","Прошу уточнить совместимость и стоимость по участку."].join("\n");
}
