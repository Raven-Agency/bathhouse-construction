import {scopeCatalog,surfaces} from "./surface-offers";
import {SurfaceDrawing} from "./surface-drawing";
import {Daylight} from "./daylight";
import {ReadyScreen} from "./roof";
import {Art, Mark, Icon, Scene, FloorPlan} from "./art";
import {Configurator} from "./configurator";
import {Masthead} from "./masthead";
import {
  data as reference, catalog, samples, signature, nav, quick, notices, capacities as C, footer, channels,
  projectLabel, projectCTA, money, groupNote, isExample, type Project, type Item, type LinkId
} from "./content";
import {type PublicProfile} from "./profile-type";
import {Menu, Request, More, Dialog, Back, OpenPlan, Estimate, Inquiry} from "./controls";

type SiteData={data:typeof reference;profile?:PublicProfile};
function Collection(props: Parameters<typeof More>[0]){
 // Static records stay in the server tree; hydrate the control only when there is more to reveal.
 if(Array.isArray(props.children)&&props.children.length<=props.initial){
   return <div id={props.id} className={props.className}>{props.children}</div>
 }
 return <More {...props}/>;
}
function Note({text,items=[]}:{text?:string;items?:Item[]}){
 const line=text??groupNote(items);
 return line?<p className="disclosure">{line}</p>:null;
}
function Links({items,scope}:{items:LinkId[];scope?:PublicProfile["surfaceScope"]}){
 return items.map(id=><a key={id} href={"#"+id}>{(scope?({cutaway:"Образец",plot:"Замеры",projects:"Варианты",services:"Направления",solutions:"Сравнение",inquiry:"Запрос"} as Partial<Record<LinkId,string>>)[id]:undefined)??nav.find(([k])=>k===id)?.[1]}</a>);
}
function Opening({p,profile}:{p:Project}&SiteData){
 return <section id="opening" tabIndex={-1} aria-labelledby="main-title">
  <Scene barrel={profile?.wall==="barrel"} masonry={profile?.wall==="brick"} hero p={p} slug="opening"/>

  <div className="offer">
   <h1 id="main-title">{profile?<span data-layer="title" className="client-headline"><span>{profile.head[0]}</span><span>{profile.head[1]}</span></span>:<Art art="title" id="title" alt={signature.title} eager sizes="(max-width:760px) 85vw, 46vw"/>}</h1>
   <p>{profile?.intro??signature.intro}</p>
   <a className="honey" href="#projects"><Icon name="play"/>{profile?.surfaceScope?"Сравнить варианты":"Выбрать проект"}</a>
  </div>

  <div className="index">
   <Art art="index" eager id="index" alt={signature.sampleNumber} sizes="(max-width:760px) 64px, 10vw"/>
   <span>{profile?"Эскиз для сравнения":"Проект "+projectLabel(p)}</span>
  </div>
  <Note text={profile?.surfaceScope?"Дом показан как контекст. Страница посвящена только теме: "+profile.scope+".":profile?.interior?"Учебный внешний вид здания. Предмет запроса — парная внутри, не строительство дома.":isExample(p)?notices.lead:notices.mark}/>
 </section>
}

function Plot({data,profile}:SiteData){
 return <section id="plot" aria-labelledby="plot-title">
  <div className="plot-paper">
   <div className="engraving" data-group="drafting">
    <span className="torn"><Art art="slip" id="slip" sizes="(max-width:760px) 35vw, 25vw"/><Art art="note" id="note" alt={signature.note} sizes="(max-width:760px) 22vw, 14vw"/></span>
    <svg viewBox="0 0 320 232" className="arc" data-layer="arc" aria-hidden="true"><path pathLength="1" d="M222 221C184 228 162 215 174 205C193 189 274 177 284 196C293 209 248 219 222 221Z" fill="none" stroke="currentColor" strokeWidth="1.25"/></svg>
    <Art art="compass" className="compass" id="compass" sizes="(max-width:760px) 24vw, 13vw"/>
    <Art art="hand" className="hand" id="hand" sizes="(max-width:760px) 54vw, 28vw"/>
   </div>
   <div className="plot-list">
    <h2 id="plot-title">{profile?.surfaceScope?"Что подготовить к запросу":profile?.interior?"Что проверить в помещении":"Что проверить на участке"}</h2>
    <Collection id="plot-checks" initial={C.plot} className="plot-checks" label="Ещё вопросы об участке">
     {data.plot.map(q=><div key={q.id} data-record={q.id}><Icon name={q.id==="location"?"plan":q.id}/><div>
      <h3>{q.name}</h3><p>{q.body}{isExample(q)&&data.plot.some(x=>!isExample(x))&&" (пример)"}</p></div>
     </div>)}
    </Collection>
   </div>
   <figure className="rings"><span className="ring-crop"><Art art="tree" id="rings" sizes="(max-width:760px) 48vw, 29vw"/></span><figcaption>Древесина<br/>{profile?.wall==="brick"?"для отделки":"для бани"}</figcaption></figure>
  </div>
  <Note items={data.plot}/>

 </section>
}

function ProjectCard({p,profile}:{p:Project}&SiteData){
 return <article className="project-card" data-record={p.id}>
  <OpenPlan id={p.id} name={p.name}>
   {profile?.surfaceScope?<SurfaceDrawing kind={profile.surfaceScope} index={Number(p.id.split("-")[1])||0}/>:<Scene barrel={profile?.wall==="barrel"} masonry={profile?.wall==="brick"} p={p} slug={"project-"+p.id}/>}
   <span className="project-text"><span className="project-name">{p.name}{profile&&isExample(p)?" *":""}</span>
    <span className="project-specs">
     <span><Icon name="wall"/>{p.kind}</span><span><Icon name="wash"/>{p.bath}</span><span><Icon name="outdoor"/>{p.exit}</span>
     <span className="sum"><span>{money(p.price)}</span><small>{isExample(p)?"Пример суммы":"Стоимость"}</small></span>
    </span>
   </span>
  </OpenPlan>
 </article>
}
function Projects({data,profile}:SiteData){
 return <section id="projects" aria-labelledby="project-title">
  <div className="width catalog">
   <div className="poster">
    <h2 id="project-title">{profile?.surfaceScope?<span className="surface-poster">{surfaces[profile.surfaceScope].catalog}</span>:<Art art="poster" id="poster" alt={signature.projectTitle} sizes="(max-width:760px) 50vw, 22vw"/>}</h2>
    <Request className="honey" mode="custom"><Icon name="plan"/>По своему эскизу</Request>
   </div>
   <Collection label="Ещё проекты" id="project-grid" initial={C.projects} step={3} className="project-grid">{data.projects.map(p=><ProjectCard data={data} profile={profile} p={p} key={p.id}/>)}</Collection>
   <Note text={profile?.surfaceScope?"Все эскизы условные, не изображения конкретных изделий. * — учебный вариант, не подтверждённый ассортимент. Цену и наличие уточняют отдельно.":profile?"Все изображения и схемы здесь иллюстративны, не показывают реальные проекты. * — учебный проект с примерной суммой, не предложение подрядчика.":data.projects.some(isExample)?notices.photo+" "+notices.demo+" Суммы в примерах не являются офертой.":undefined}/>
  </div>
  <Dialog id="project-dialog" title={profile?.surfaceScope?"Выбранный вариант":"План бани"} classes="project-dialog">
   {data.projects.map(p=><article key={p.id} data-plan={p.id} hidden>
    <h2>{p.conceptArt?"О проекте ":"План бани "}{projectLabel(p)}</h2>{p.conceptArt&&<p className="disclosure">На иллюстрации ниже учебная схема, не чертёж этого проекта.</p>}
    <div className="dialog-art">{profile?.surfaceScope?<SurfaceDrawing kind={profile.surfaceScope} index={Number(p.id.split("-")[1])||0}/>:<><Scene barrel={profile?.wall==="barrel"} masonry={profile?.wall==="brick"} p={p} slug={"details-"+p.id}/><FloorPlan p={p} barrel={profile?.wall==="barrel"} sections={/одн[оау]|Одна секция/i.test(p.rooms)?1:/три секции|три отделения/i.test(p.rooms)?3:2} id={"drawing-"+p.id}/></>}</div>
    {p.extraViews.length>0&&<details className="views"><summary>Ещё виды<i aria-hidden="true"/></summary>
    {p.extraViews.map((art,i)=><Art key={art+i} id={p.id+"-view-"+i} art={art} alt={"Вид "+(i+2)+" бани "+projectLabel(p)}/>)}</details>}
    <div className="plan-copy"><div><h3>{p.conceptArt?"Что известно о проекте":"Помещения"}</h3><p>{p.rooms}</p><small>{notices.scheme}</small></div>
    <div><h3>{isExample(p)?"Пример: ":""}{money(p.price)}</h3><p>{p.conceptArt&&"Учебный пример состава: "}{p.included.map(q=>q.name+(isExample(q)&&!isExample(p)?" (пример)":"")).join(", ")}.</p><p>Уточнить отдельно: {p.separate.map(q=>q.name.toLowerCase()+(isExample(q)&&!isExample(p)?" (пример)":"")).join(", ")}.</p></div></div>
    <Note items={[p,...p.included,...p.separate]} text={isExample(p)?notices.photo+" "+notices.price+" "+notices.demo:undefined}/>
    <div className="plan-actions"><Request className="solid" project={p.id}>{projectCTA(p)}</Request><Back/></div>
   </article>)}
  </Dialog>
 </section>
}

function Services({data,profile}:SiteData){
 return <section id="services" aria-labelledby="service-title" className="light">
  <div className="width">
   <h2 id="service-title">{profile?.surfaceScope?"Что обсуждать при выборе":"Что можно заказать"}</h2>
   <div className="service-grid">
    <div><Collection label="Все услуги" className="jobs" initial={C.work} id="jobs">
    {data.work.map(r=><div data-record={r.id} key={r.id}>
     <h3>{r.name}</h3><p>{r.body}</p>{isExample(r)&&data.work.some(x=>!isExample(x))&&<small>Пример услуги</small>}
    </div>)}</Collection></div>
    <div><Collection label="Все варианты" className="pieces" initial={C.variants} id="pieces">
    {data.variants.map(r=><article key={r.id} data-record={r.id}>
      {profile?.surfaceScope?<SurfaceDrawing kind={profile.surfaceScope}/>:<Art art={r.art} id={"sample-"+r.id} sizes="(max-width:760px) 105px, 15vw"/>}
      <h3>{r.name}</h3><p>{r.body}</p>
      {isExample(r)&&(profile||data.variants.some(x=>!isExample(x)))&&<small>Пример</small>}
      <Request className="underline" topic={profile&&isExample(r)?"В демонстрации есть пример «"+r.name+"». Возможна ли такая комплектация?":"Интересует вариант «"+r.name+"». Расскажите о комплектации."}>Уточнить вариант</Request>
    </article>)}</Collection></div>
   </div>
   <Note items={[...data.work,...data.variants]} text={profile?"Материалы и услуги с пометкой «пример» показаны для сравнения и не подтверждены организацией.":undefined}/>
  </div>
 </section>
}
function Costs({data}:SiteData){
 return <section id="estimate" aria-labelledby="cost-title" className="light">
  <div className="width">
   <h2 id="cost-title">Что входит в стоимость</h2>
   <Estimate projects={data.projects.map(({id,name})=>({id,name}))}>
   {data.projects.map(p=><div key={p.id} data-record={p.id}>
    <div className="sum-copy"><strong className={p.price&&p.price>=10000000?"extended":undefined}>{money(p.price)}</strong>{isExample(p)&&<small>{notices.price}</small>}</div>
    <div className="bill">{([["Входит в сумму",p.included,C.included],["Уточнить отдельно",p.separate,C.separate]] as const).map(([title,items,count])=><div key={title}>
     <h3>{p.conceptArt?"Пример: ":""}{title}</h3><ul>{items.slice(0,count).map(q=><li data-record={q.id} key={q.id}>{q.name}{isExample(q)&&!isExample(p)&&" (пример)"}</li>)}</ul>
    </div>)}</div>
    <details className="bill-full"><summary>Полный состав<i aria-hidden="true"/></summary>
     <div className="bill">{[p.included,p.separate].map((rows,index)=><div key={index}><h3>{index===0?"Что учтено":"Что спросить"}</h3>
      {rows.map(q=><p key={q.id}><b>{q.name}{isExample(q)&&!isExample(p)&&" (пример)"}.</b> {q.body}</p>)}</div>)}</div>
    </details>
    <Request className="solid" project={p.id} topic={"Пришлите, пожалуйста, разбивку по работам. Что войдёт в стоимость? Отдельно интересуют: "+p.separate.map(q=>q.name.toLowerCase()+(isExample(q)&&!isExample(p)?" (пример)":"")).join(", ")+"."}>Запросить разбивку<Icon name="arrow"/></Request>
    <Note items={[p,...p.included,...p.separate]}/>
   </div>)}
   </Estimate>
  </div>
 </section>
}
function Process({data,profile}:SiteData){
 return <section id="process" aria-labelledby="process-title">
  <div className="width">
   <h2 id="process-title">{profile?.surfaceScope?"От замера":"От эскиза"}<br/>{profile?.surfaceScope?"до запроса":"до приёмки"}</h2>
   <span className="beam-clip"><Art id="frame" art="post" className="post" sizes="(max-width:760px) 174px, 19vw"/></span>
   <Collection label="Все этапы" id="steps" initial={C.process} className="steps">
    {data.process.map((s,i)=><div key={s.id} data-record={s.id}>
     <span className="step-num" aria-hidden="true">{String(i+1).padStart(2,"0")}</span>
     <div><h3>{s.name}</h3><p>{s.body}{isExample(s)&&data.process.some(x=>!isExample(x))&&" (пример)"}</p></div>
    </div>)}
   </Collection>
   <Request className="underline" topic="Какие сроки можно зафиксировать для каждого этапа?">Уточнить сроки<Icon name="arrow"/></Request>
   <Note items={data.process}/>
  </div>
 </section>
}
function Solutions({data,profile}:SiteData){
 return <section id="solutions" className="light" aria-labelledby="solution-title">
  <div className="width">
   <h2 id="solution-title">{profile?.surfaceScope?"Два варианта для сравнения":data.solutions.length===2?"Одна задача, две планировки":"Одна задача, разные планировки"}</h2>
   <p className="lead">{profile?.surfaceScope?surfaces[profile.surfaceScope].lead:profile?.wall==="barrel"?"Сколько отделений нужно внутри корпуса?":profile?.interior?"Как расположить парную и место для мытья?":"Как выйти из моечной на воздух?"}</p>
   <Collection id="comparisons" label="Ещё решения" className="solutions" initial={C.solutions} step={2}>
    {data.solutions.map((r,i)=>{
     const p=[...data.projects,...samples.projects].find(q=>q.id===r.project);
     if(!p)throw Error("Нет связанной планировки для "+r.id);
     return <article key={r.id} data-record={r.id}>
      {profile?.surfaceScope?<SurfaceDrawing kind={profile.surfaceScope} index={i}/>:<FloorPlan p={p} barrel={profile?.wall==="barrel"} sections={i+2} id={"solution-"+r.id}/>}
      <h3>{profile?.wall==="barrel"||profile?.interior?"Учебный вариант":projectLabel(p)}. {r.name}</h3><p>{r.body}</p>
      <Request className="underline" project={data.projects.some(q=>q.id===r.project)?p.id:undefined} topic={(profile?.wall==="barrel"||profile?.interior?"Хочу обсудить пример: ":"Хочу такой же выход из моечной: ")+r.name.toLowerCase()+"."}>Хочу так же<Icon name="arrow"/></Request>
      <Note text={isExample(r)?notices.photo:undefined}/>
     </article>
    })}
   </Collection>
   <Note items={data.solutions}/>
  </div>
 </section>
}
function Reviews({data}:SiteData){
 return <section id="reviews" className="light" aria-labelledby="reviews-title"><div className="width">
  <h2 id="reviews-title">На что обратили внимание</h2>
  <Collection id="remarks" className="remarks" initial={C.reviews} label="Все отзывы">
   {data.reviews.map(r=><figure key={r.id} data-record={r.id}>
    <blockquote>«{r.body}»</blockquote><figcaption>{isExample(r)?notices.review:r.name}</figcaption>
   </figure>)}
  </Collection>
  <Note items={data.reviews}/>
 </div></section>
}
function FAQ({data}:SiteData){
 return <section id="faq" className="light" aria-labelledby="faq-title"><div className="width">
  <h2 id="faq-title">Что спросить до заказа</h2>
  <div><Collection id="questions" label="Ещё вопросы" className="questions" initial={C.faq}>
   {data.faq.map(q=><details key={q.id} data-record={q.id}><summary>{q.name}<i aria-hidden="true"/></summary><p>{q.body}{isExample(q)&&data.faq.some(x=>!isExample(x))&&" (пример)"}</p></details>)}
  </Collection><Request className="underline">Задать свой вопрос<Icon name="arrow"/></Request></div>
  <Note items={data.faq}/>
 </div></section>
}
function Contacts({data,profile}:SiteData){
 return <>
  <section id="inquiry" tabIndex={-1} aria-labelledby="request-title"><div className="width">
   <Inquiry specific={profile?.surfaceScope?surfaces[profile.surfaceScope].subject:undefined} interior={profile?.interior} company={profile?.brand} subject={profile?.question} projects={data.projects.map(({id,name,kind,bath,exit,price,status})=>({id,name,kind,bath,exit,price,status}))}/>
   <Note text={notices.contact+" "+notices.demo}/>
  </div></section>
  <section id="contacts" aria-labelledby="contacts-title">
   <Art art="contact" id="evening" sizes="(max-width:760px) 944px, 100vw"/>
   <span className="porch-clip"><Art art="post" id="porch" className="porch" sizes="(max-width:760px) 140px, 16vw"/></span>
   <div className="width"><h2 id="contacts-title">{profile?.surfaceScope?"Обсудить выбор":profile?.interior?"Обсудить парную":"Обсудить участок"}<br/>{profile?.surfaceScope?"и детали":profile?.interior?"и оснащение":"и доставку"}</h2>
    {profile?<><p>{profile.brand}{profile.address?" · "+profile.address:""}</p><p>{profile.links.map(([label,url],i)=><span key={url}>{i>0?" · ":""}<a href={url} target="_blank" rel="noopener noreferrer">{label}</a></span>)}</p></>:<p>{channels.destinations.map(c=>c.name).join(", ")}</p>}
    <p>{notices.contact}</p>
    <a className="underline" href="#inquiry">Подготовить сообщение<Icon name="arrow"/></a>
    <Note text={notices.photo}/>
   </div>
  </section>
 </>
}

 export function Website({profile}:{profile?:PublicProfile}){
 const data=profile?catalog({variants:samples.variants.filter(v=>profile.variants.includes(v.id==="rounded"?"log":v.id)).map(v=>({...v,status:"verified",body:({frame:"Каркасное исполнение есть в предложении компании.",square:"Брус указан среди доступных материалов стен.",rounded:"Бревенчатая технология присутствует в предложении компании.",module:"У компании есть отдельное модульное направление."})[v.id]??v.body})),process:profile.stages.map(([name,body],i)=>({id:"verified-stage-"+i,name,body,status:"verified"})),projects:profile.projects.map((q,i)=>({id:"documented-"+i,name:q.name,choose:q.name,status:"verified",kind:q.kind,bath:"Сверить помещения",exit:"Обсудить вход",price:q.price,plan:q.format,art:({direct:"house",pod:"pod",lounge:"timber",vestibule:"roundlog"})[q.format],rooms:q.detail,extraViews:[],included:[],separate:[],conceptArt:true})),work:profile.services.map((s,i)=>({id:"verified-"+i,status:"verified",name:s[0],body:s[1]})),faq:profile.faq.map(([name,body],i)=>({id:"verified-question-"+i,status:"verified",name,body}))}):reference;
 if(profile?.wall==="brick"){
  // A fresh data projection exists for this request only. Never mutate the
  // shared fixture objects or the immutable default profile.
  data.projects=data.projects.map(q=>({...q,art:"house",kind:q.status==="illustrative"?"Учебный кирпичный вариант":q.kind}));
  data.variants=data.variants.map((v,i)=>({...v,status:"illustrative",name:["Отделка парной","Подвоз материалов","Дерево в интерьере","Отделка террасы"][i%4],body:["Образец для обсуждения обшивки; это не материал наружной стены.","Учебная иллюстрация для обсуждения границ поставки. Кладку выполняют на участке.","Сравните с проектировщиком материалы внутренней отделки.","Уточните отделку террасы отдельно от кирпичной коробки."][i%4]}));
 }
 if(profile?.wall==="barrel"){
  data.projects=data.projects.map(q=>({...q,art:"house",kind:q.status==="illustrative"?"Баня-бочка, учебный пример":q.kind}));
  data.variants=data.variants.map((v,i)=>({...v,status:"illustrative",name:["Обшивка парной","Доставка корпуса","Основание и опоры","Наружная отделка"][i%4],body:["Обсудите материал поверхностей внутри парной.","Наметьте место разгрузки и направление входа.","Уточните опорные точки, покрытие и уклон площадки.","Образцы древесины — иллюстрации для обсуждения отделки."][i%4]}));
 }
 if(profile?.interior){
  const rows=(entries:[string,string][],prefix:string)=>entries.map(([name,body],i)=>({id:prefix+i,name,body,status:"illustrative" as const}));
  data.plot=rows([["Размеры","Отметьте длину, ширину и высоту помещения."],["Дверь","Нанесите на эскиз вход и направление открывания."],["Мокрая зона","Отметьте воду, слив и проход к моечной."],["Электричество","Спросите, какие точки подключения нужны для выбранного оборудования."],["Вентиляция","Покажите существующие приточные и вытяжные отверстия."]],"room-");
  data.process=rows([["Помещение","Снять размеры и отметить существующие коммуникации."],["Режим","Обсудить желаемый режим парения."],["Оснащение","Уточнить состав оборудования."],["Отделка","Согласовать поверхности и размещение полков."],["Приёмка","Сверить выполненные работы с договором."]],"inside-");
  data.projects=data.projects.map((q,i)=>({...q,name:["Парная с отдельной мойкой","Компактная парная","Парная рядом с местом отдыха","Выход через предбанник"][i%4],kind:"Пример домашней парной",price:[185000,210000,275000,315000][i%4],rooms:"Схема помогает обсудить оснащение и подход к парной внутри уже существующего здания. Это не заказ наружной коробки.",included:rows([["Оборудование","Уточнить печь и подключение."],["Полки","Обсудить количество и расположение."],["Обшивка","Сопоставить материал с режимом парения."],["Монтаж","Обсудить условия установки."]],"inside-cost-"),separate:rows([["Доставка","Уточнить доставку до помещения."],["Инженерные сети","Согласовать точку подключения."],["Подготовка","Проверить основание и ограждения внутри."]],"inside-extra-")}));
  data.variants=data.variants.map((v,i)=>({...v,status:"illustrative",name:["Каркас для обшивки","Комплект для парной","Древесина полков","Отделка стен"][i],body:["Обсудите основание под внутреннюю обшивку.","Согласуйте перечень оборудования для помещения.","Сравните образцы материала полков.","Уточните вид отделки и её совместимость с режимом парения."][i]}));
 }
 if(profile?.wall==="barrel"||profile?.interior){
  const options=profile?.interior?[["Парная рядом с моечной","Стоит заранее проверить место для двери и прохода."],["С отдельной раздевалкой","Зона переодевания отделена от моечной."]]:[["Два отделения","Из предбанника проходят в парную. Мытьё можно обсудить в том же помещении."],["Три отделения","Моечная находится между предбанником и парной."]];
  data.solutions=data.solutions.map((r,i)=>({...r,name:options[i%2][0],body:options[i%2][1]}));
 }
 if(profile?.surfaceScope)scopeCatalog(data,profile.surfaceScope,profile.displayItems??[]);
 const view={data,profile};
 const content=<>
  <a className="skip" href="#projects">Перейти к планировкам</a>
  <Masthead>
   <div className="menu-side">
    <Menu icon={<Icon name="menu"/>}><Links scope={profile?.surfaceScope} items={nav.map(([k])=>k)}/></Menu>
    <nav className="quick" aria-label="Быстрые ссылки"><Links scope={profile?.surfaceScope} items={quick}/></nav>
   </div>
   <Mark profile={profile}/>
   <Request className="own" mode="custom"><Icon name="edit"/><span>Свой проект</span></Request>
  </Masthead>
  <main>
   <Opening {...view} p={profile?samples.projects[0]:data.projects[0]}/>
   <ReadyScreen brand={profile?.brand}/>
   <Configurator surfaceScope={profile?.surfaceScope} interior={profile?.interior} rearFlue={profile?.rearFlue} wall={profile?.wall} modular={profile?.modular} direction={profile?.scope}/>
   <div className="handover">
    <Plot {...view}/>
    <div className="sprig" aria-hidden="true">
     <div className="leaf-edge"><Art art="leaves" id="leaves" sizes="(max-width:760px) 40vw, 27vw"/></div>
    </div>
    <Projects {...view}/>
   </div>
   <div id="construction"><div className="workshop">
    <Services {...view}/><Costs {...view}/><Process {...view}/>
   </div></div>
   <Solutions {...view}/><Reviews {...view}/><FAQ {...view}/><Contacts {...view}/>
  </main>
  <footer id="footer"><div className="width">
   <Mark small profile={profile}/>
   <nav aria-label="Ссылки внизу страницы"><Links scope={profile?.surfaceScope} items={footer}/><a href="#opening">Наверх<Icon name="up"/></a></nav>
   <p>{notices.end}</p>
  </div></footer>
  <Daylight/>
 </>;
 return profile?<div className="client-scope" data-client-name={profile.brand} data-compact-offer={profile.compactOffer||undefined} data-long-mark={profile.compactOffer&&profile.brand.length>30||undefined} style={profile.colors as React.CSSProperties}>{content}</div>:content
}
