function unlock(total,circulating,price,unlockAmount){
  const values=[total,circulating,price,unlockAmount];
  if(values.some(v=>typeof v!=="number"||!Number.isFinite(v)||v<0)||total<=0||circulating>total||unlockAmount>total-circulating) throw Error("Enter non-negative finite values; circulating plus unlocked tokens cannot exceed total supply.");
  const after=circulating+unlockAmount;
  const result={fdv:total*price,currentMarketCap:circulating*price,postUnlockMarketCap:after*price,postUnlockCirculating:after,unlockPctTotal:100*(unlockAmount/total),circulatingIncreasePct:circulating===0?null:100*(unlockAmount/circulating)};
  if(Object.values(result).some(v=>v!==null&&!Number.isFinite(v)))throw Error("Values exceed calculator precision.");
  return result;
}

function allowanceData(owner,spender){
  const valid=/^0x[0-9a-fA-F]{40}$/;
  if(!valid.test(owner)||!valid.test(spender))throw Error("Enter valid EVM addresses (0x plus 40 hex digits).");
  return "0xdd62ed3e"+owner.slice(2).toLowerCase().padStart(64,"0")+spender.slice(2).toLowerCase().padStart(64,"0");
}

function decodeAllowance(hex){
  if(!/^0x[0-9a-fA-F]{64}$/.test(hex))throw Error("Invalid ERC-20 allowance response.");
  const n=BigInt(hex);
  return {raw:n.toString(),isZero:n===0n,isMaxUint256:n===(1n<<256n)-1n};
}

function summarize(records){
  let cost=0,received=0;
  for(const r of records){
    if(!Number.isFinite(r.cost)||!Number.isFinite(r.received)||r.cost<0||r.received<0)throw Error("Invalid cost or received amount.");
    cost+=r.cost;received+=r.received;
  }
  if(!Number.isFinite(cost)||!Number.isFinite(received))throw Error("Totals exceed numeric precision.");
  return {count:records.length,cost,received,net:received-cost};
}

function runTests(){
  const assert=(v,label)=>{if(!v)throw Error(label);};
  const rejects=(fn,label)=>{let failed=false;try{fn()}catch{failed=true}assert(failed,label)};
  const a="0x"+"1".repeat(40),b="0x"+"2".repeat(40);
  assert(unlock(1000,200,2,100).postUnlockMarketCap===600,"unlock market cap");
  assert(unlock(1000,200,2,100).circulatingIncreasePct===50,"unlock percentage");
  assert(unlock(1000,0,2,100).circulatingIncreasePct===null,"zero circulating");
  rejects(()=>unlock(100,90,1,11),"oversupply rejected");
  rejects(()=>unlock(100,90,-1,1),"negative price rejected");
  assert(allowanceData(a,b)==="0xdd62ed3e"+"0".repeat(24)+"1".repeat(40)+"0".repeat(24)+"2".repeat(40),"allowance calldata");
  rejects(()=>allowanceData("bad",b),"bad address rejected");
  assert(decodeAllowance("0x"+"0".repeat(64)).isZero,"zero allowance");
  assert(decodeAllowance("0x"+"f".repeat(64)).isMaxUint256,"max allowance");
  rejects(()=>decodeAllowance("0x"),"bad allowance rejected");
  assert(summarize([{cost:2,received:10},{cost:3,received:0}]).net===5,"tracker net");
  rejects(()=>summarize([{cost:-1,received:0}]),"negative cost rejected");
  return 12;
}
console.log(runTests()+' tests passed');
