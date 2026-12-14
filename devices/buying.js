/* Shared device tools. No entered amounts, search text or quiz answers leave this page. */
(() => {
  'use strict';
  const guide = document.querySelector('main[data-device-guide]');
  if (!guide) return;
  const track = action => {
    if (typeof window.gtag === 'function') window.gtag('event','mlg_device_action',{
      device_action:action, device_page:guide.dataset.deviceGuide, page_path:location.pathname
    });
  };
  guide.addEventListener('click',event=>{
    const action = event.target.closest('[data-gear-event]')?.dataset.gearEvent;
    if (action) track(action);
  });
  const yen = n => n.toLocaleString('ja-JP') + '円';
  function value(root, name, required=false) {
    const input = root.querySelector('[name="'+name+'"]');
    const result = !input.validity.valid ? null : input.value === '' ? (required ? null : 0) : input.valueAsNumber;
    input.setAttribute('aria-invalid', String(result === null));
    return result;
  }
  const budget = document.getElementById('set-budget');
  if (budget) {
    const forward=budget.querySelector('[data-mlg-funnel="gear-budget-to-quiz"]');
    let band='';
    // Pass only the selected price bracket to the quiz in the same tab, once.
    forward.addEventListener('click',()=>{
      try {
        sessionStorage.removeItem('mlg:quiz-band');
        if(band)sessionStorage.setItem('mlg:quiz-band',JSON.stringify({band,at:Date.now()}));
      }catch {}
    });
    const out = budget.querySelector('output'), hint = budget.querySelector('#gear-budget-hint');
    function update(){
      const [full, display, input] = ['total','display','input'].map(k=>value(budget,k,k==='total'));
      const valid = [full,display,input].every(Number.isInteger);
      const rest = full - display - input;
      band=!valid || rest<=0 ? '' : rest<120000 ? 'under12' : rest<180000 ? '12-18' :
        rest<250000 ? '18-25' : rest<350000 ? '25-35' : '35plus';
      forward.textContent=band?'予算を引き継いでPC診断 →':'遊ぶゲームからPC診断 →';
      out.textContent = !valid ? '入力を確認' : rest < 0 ? yen(-rest)+' 超過' : yen(rest);
      hint.textContent = !valid ? '総予算を入力してください。各金額は0〜9,999,999円の整数です。' :
        rest<=0 ? 'PC本体を買える予算が残っていません。手持ちの周辺機器を使えるか見直しましょう。' :
        rest<120000 ? '専用GPUが必要なら中古も候補です。ゲームの推奨環境と保証を確認しましょう。' :
        '送料・保証料もこの金額に含めて見積もりましょう。';
      budget.querySelector('.gear-balance').classList.toggle('gear-short',!valid || rest<=0);
    }
    budget.addEventListener('input',update);
    budget.addEventListener('change',()=>track('budget_edit'));
    budget.querySelectorAll('[data-plan]').forEach(button=>button.addEventListener('click',()=>{
      const plan=button.dataset.plan.split(',');
      budget.querySelectorAll('input').forEach((field,i)=>field.value=plan[i]);
      update();track('budget_example');
    }));
    update();
  }
  const form=guide.querySelector('.gear-quotes');
  if (form){
    const diff=document.getElementById('quote-diff');
    let compared=false;
    function calculate(){
      const [a,b]=['A','B'].map(key=>{
        const amounts=['base','post','options'].map(field=>value(form,key+field,field==='base'));
        const total=amounts.every(Number.isInteger) ? amounts.reduce((x,y)=>x+y,0) : null;
        const empty=form.elements[key+'base'].value==='' && form.elements[key+'base'].validity.valid;
        if(empty) form.elements[key+'base'].removeAttribute('aria-invalid');
        document.getElementById('quote-'+key).textContent=total===null ?
          (empty?'本体価格を入力してください':'0〜9,999,999円の整数で入力') : '合計 '+yen(total);
        return total;
      });
      diff.textContent= a===null || b===null ? '本体価格を2つ入力すると差額が分かります。' :
        a===b?'支払い総額は同じです。':'見積もり'+(a<b?'A':'B')+'が '+yen(Math.abs(a-b))+' 安くなります。';
      if(!compared && a!==null && b!==null){compared=true;track('estimate_compared');}
    }
    form.addEventListener('input',calculate);
    form.addEventListener('submit',e=>e.preventDefault());
    form.addEventListener('reset',()=>{compared=false;requestAnimationFrame(calculate);});
    calculate();
  }

  // The public offer is dated in JST. Do not infer stock or show a running countdown.
  const promo=guide.querySelector('[data-gear-promo]');
  if (promo){
    const start=Date.parse('2026-12-15T00:00:00+09:00'), end=Date.parse('2026-12-26T00:00:00+09:00');
    function visibility() {
      const now=Date.now();
      promo.hidden=now<start || now>=end;
    }
    visibility();
    window.addEventListener('pageshow',visibility);
    document.addEventListener('visibilitychange',visibility);
    for (const time of [start,end]){
      const delay=time-Date.now();
      if(delay>0 && delay<2147483647)setTimeout(visibility, delay+100);
    }
  }
  guide.querySelectorAll('.gear-piece img').forEach(img=>{
    const failed=()=>{img.hidden=true;img.parentNode.classList.add('gear-no-image');};
    if(img.complete && !img.naturalWidth)failed();
    else img.addEventListener('error',failed,{once:true});
  });
})();
