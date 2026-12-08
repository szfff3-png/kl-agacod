'use client';
import { useEffect, useState } from 'react';
type Order = {
  id:string; order_number:string; subtotal:number; shipping_fee:number; total_amount:number;
  delivery_address:string; delivery_area:string; payment_method:string; payment_status:string;
  order_status:string; created_at:string;
  customers?:{full_name:string;phone:string}|null;
  order_items?:{product_name:string;quantity:number}[];
};
const orderLabels:Record<string,string> = {pending:'待员工确认',accepted:'已接单',delivering:'配送中',delivered:'已送达',completed:'已完成',cancelled:'已取消',delivery_failed:'配送失败',rejected:'已拒绝'};
const payLabels:Record<string,string> = {pending:'待收款',paid:'已收款',partial:'部分收款',refunded:'已退款'};
export default function Admin() {
 const [password,setPassword]=useState(''); const [logged,setLogged]=useState(false); const [orders,setOrders]=useState<Order[]>([]); const [error,setError]=useState(''); const [loading,setLoading]=useState(false);
 async function load(){setLoading(true);const r=await fetch('/api/admin/orders');const j=await r.json();if(!r.ok){setError(j.error||'读取失败');setLogged(false)}else{setOrders(j.orders||[]);setError('')}setLoading(false)}
 async function login(e:React.FormEvent){e.preventDefault();const r=await fetch('/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password})});const j=await r.json();if(!r.ok){setError(j.error);return}setLogged(true);load()}
 async function update(id:string,fields:Record<string,any>){const r=await fetch(`/api/admin/orders/${id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(fields)});const j=await r.json();if(!r.ok){setError(j.error);return}load()}
 useEffect(()=>{if(logged)load()},[logged]);
 if(!logged)return <main className="adminWrap"><div className="adminLogin"><div className="brand dark">KL <span>AGA</span>COD</div><h1>老板管理后台</h1><p className="muted">请使用部署时设置的管理员密码登录。</p><form onSubmit={login}><label>管理员密码</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/><button className="submit">登录</button></form>{error&&<p className="errorText">{error}</p>}<a href="/">← 返回订购网站</a></div></main>;
 const total=orders.reduce((s,o)=>s+Number(o.total_amount||0),0); const paid=orders.filter(o=>o.payment_status==='paid').reduce((s,o)=>s+Number(o.total_amount||0),0);
 return <main className="adminWrap"><div className="adminMain"><div className="adminTop"><div><div className="brand dark">KL <span>AGA</span>COD</div><h1>订单管理</h1></div><button className="refresh" onClick={load}>刷新</button></div><div className="stats"><div><small>订单数量</small><b>{orders.length}</b></div><div><small>订单总额</small><b>RM {total.toFixed(2)}</b></div><div><small>标记已收款</small><b>RM {paid.toFixed(2)}</b></div></div>{error&&<p className="errorText">{error}</p>}{loading&&<p>正在读取订单…</p>}{orders.map(o=><article className="adminOrder" key={o.id}><div className="orderTop"><b>{o.order_number}</b><span>{new Date(o.created_at).toLocaleString('zh-CN')}</span></div><h3>{(o.order_items||[]).map(x=>`${x.product_name} × ${x.quantity}`).join('、') || '蛋糕订单'} · RM {Number(o.total_amount).toFixed(2)}</h3><p>{o.customers?.full_name || '客户'} · {o.customers?.phone || '无电话'}</p><p>{o.delivery_area} · {o.delivery_address}</p><p>付款方式：{o.payment_method==='cash'?'现金':'公司统一 QR'}　收款：{payLabels[o.payment_status]||o.payment_status}</p><div className="adminControls"><select value={o.order_status} onChange={e=>update(o.id,{order_status:e.target.value})}>{Object.entries(orderLabels).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select><select value={o.payment_status} onChange={e=>update(o.id,{payment_status:e.target.value})}>{Object.entries(payLabels).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></div></article>)}{!orders.length&&!loading&&<p className="muted">暂无订单。</p>}</div></main>;
}
