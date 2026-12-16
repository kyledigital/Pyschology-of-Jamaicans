(()=>{
 const groups=[
  ['next-move','work strength practice-no challenge make-link heart digital phish-check phish-reset phish-feedback portfolio brief brief-make brief-result'],
  ['money-life','money pay spend budget-reset bill budget-result budget loan-reveal loan-result risk-check risk-reset risk-feedback jmd fx-result invest forex'],
  ['family','car-tool child-tool housing childcare']
 ];
 function jump(){
  const id=location.hash.slice(1),group=groups.find(([,ids])=>ids.split(' ').includes(id));
  if(group)location.replace(group[0]+'.html#'+id);
  if(['spend-bar','percentage'].includes(id))location.replace('money-life.html#budget')
 }
 jump();addEventListener('hashchange',jump)
})();
