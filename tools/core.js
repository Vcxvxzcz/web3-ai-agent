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

if (typeof module !== 'undefined' && module.exports) module.exports = {unlock, allowanceData, decodeAllowance, summarize};
