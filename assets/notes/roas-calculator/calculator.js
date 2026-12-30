(() => {
  const box = document.getElementById('roas-calculator');
  const fields = [...box.querySelectorAll('input')];
  const result = box.querySelector('.roas-result');
  const num = n => n.toLocaleString('ko-KR');
  const pct = n => n.toLocaleString('ko-KR',{maximumFractionDigits:1})+'%';
  function calculate() {
    const raw = fields.map(f => f.value.trim());
    const values = raw.map(v => Number(v.replaceAll(',','')));
    const [spend,sales,refund,cost] = values;
    const net = sales-refund, margin = net-cost, left = margin-spend;
    const error = (i,msg) => {
      fields[i].setAttribute('aria-invalid','true');
      result.textContent = msg;
    };
    fields.forEach(f => f.removeAttribute('aria-invalid'));
    if (!raw[0] || !raw[1]) {
      result.textContent = '광고비와 광고 매출을 입력해 주세요. 주문이 없었다면 매출에 0을 넣으세요.';
      return;
    }
    const bad = raw.findIndex((v,i) => v && (!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(v) || values[i]>999999999999));
    if (bad !== -1) return error(bad,'금액은 0 이상의 정수로 1조 원 미만까지 입력해 주세요.');
    if (!spend) return error(0,'광고비가 0원이면 ROAS를 계산할 수 없습니다.');
    if (net<0) return error(2,'환불액이 매출보다 큽니다. 같은 주문에 대한 금액인지 확인하세요.');
    const both = raw[3] !== '';
    const rows = [['입력 매출 기준 ROAS',pct(sales/spend*100)],['환불 반영 매출',num(net)+'원'],['환불 반영 ROAS',pct(net/spend*100)]];
    if (both) {
      rows.push(['광고비 차감 전',num(margin)+'원'],['손익분기 ROAS · 환불 반영',margin>0?pct(net/margin*100):'산출 불가']);
      if (refund && margin>0) rows.push(['손익분기 ROAS · 환불 전',pct(sales/margin*100)]);
      rows.push([left<0?'광고비 회수 부족액':'광고비 차감 후 잔액',num(Math.abs(left))+'원']);
    }
    result.replaceChildren();
    for(const [key,value] of rows) {
      const row = document.createElement('div'), label = document.createElement('span'), amount = document.createElement('strong');
      label.textContent = key;
      amount.textContent = value;
      row.append(label,amount);result.append(row);
    }
    const info = document.createElement('p');
    info.textContent = !both?'변동비를 넣으면 광고비 회수 여부도 계산합니다.':margin>0?'지금과 같은 환불 비율과 비용률을 가정합니다. 고정비는 제외합니다.':'광고비를 내기 전에 남는 금액이 없어 이 비율로는 회수선을 구할 수 없습니다.';
    result.append(info);
  }

  function reset(show) {
    fields.forEach(f=>f.value=show?f.dataset.sample:'');

    calculate();
  }
  for(const f of fields) {
    f.addEventListener('input',calculate);
    f.addEventListener('blur',()=>{
      if(/^\d+$/.test(f.value)&&Number(f.value)<1e12) f.value=num(Number(f.value));
    });
  }
  box.querySelector('[data-clear]').addEventListener('click',()=>{reset(false);fields[0].focus()});
  box.querySelector('[data-example]').addEventListener('click',()=>reset(true));
  calculate();
})();
