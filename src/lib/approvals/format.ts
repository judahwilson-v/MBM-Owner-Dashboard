const fields:Record<string,string>={qty:'Quantity',ratePerCft:'Rate per CFT',discountType:'Discount type',discountValue:'Discount',gstEnabled:'GST'};
function isDeleteOp(operation:string) {
  return operation==='delete'||operation==='delete_sale';
}
export function requestTitle(operation:string) {
  return operation==='edit_remarks'?'Sale note correction':operation==='edit_fields'?'Sale correction':isDeleteOp(operation)?'Sale removal request':'Request needing app review';
}
export function requestDiff(operation:string,before:string|null,after:string|null) {
  if(isDeleteOp(operation)){
    if(!before)return 'Void / Remove sale';
    try{
      const old=JSON.parse(before);
      if(old&&typeof old==='object'&&!Array.isArray(old)){
        const parts:string[]=[];
        if(old.qty!=null)parts.push(`Quantity: ${String(old.qty)}`);
        const amt=old.finalAmount??old.amount;
        if(amt!=null)parts.push(`Amount: ₹${String(amt)}`);
        if(old.remainingCredit!=null)parts.push(`Credit: ₹${String(old.remainingCredit)}`);
        if(parts.length>0)return `${parts.join(' · ')} → Void / Remove`;
      }
    }catch{}
    return 'Void / Remove sale';
  }
  if(operation!=='edit_fields')return `${before??'(blank)'} → ${after??'(blank)'}`;
  try{
    const old=JSON.parse(before??'{}'),next=JSON.parse(after??'{}');
    return Object.keys(next).map(k=>`${fields[k]??k}: ${String(old[k]??'(blank)')} → ${String(next[k]??'(blank)')}`).join('; ');
  }catch{return 'Change details could not be read. Check this request in the app.'}
}
