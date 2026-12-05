const {unlock, allowanceData, decodeAllowance, summarize} = require('../tools/core.js');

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
