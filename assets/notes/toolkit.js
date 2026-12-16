// 입력은 현재 브라우저에서만 계산하며 전송하거나 보관하지 않습니다.
(() => {
  const format = (v, digits = 0) => v.toLocaleString('ko-KR', {maximumFractionDigits: digits});
  const won = value => value > 0 && value < 1 ? '1원 미만' : format(value) + '원';
  const percent = value => value > 0 && value < .01 ? '0.01% 미만' : format(value, 2) + '%';
  const calculations = {
    quote({base, usage, file, flat, clips, comparable}) {
      const perClip = base + clips * (usage + file);
      const delta = perClip - flat;
      const headline = !comparable ? '조건을 먼저 확인하세요' : delta === 0 ? '두 안의 총액이 같아요' :
        (delta < 0 ? 'A안' : 'B안') + '이 ' + won(Math.abs(delta)) + ' 저렴해요';
      return [headline, [['A안 · 편당 추가',won(perClip)],['B안 · 정액',won(flat)]],
        !comparable ? '선택 시점, 사용 기간, 편집 가능한 파일이 다르면 총액만으로 비교하기 어려워요.' :
        'A안은 게시비에 편당 ' + won(usage+file) + '씩 ' + clips + '편을 더한 금액이에요. B안은 최대 두 편까지 같은 금액이에요.'];
    },
    ads({spend, clicks, leads, rate, margin}) {
      if (!clicks) throw Error('광고 클릭 수를 1회 이상 입력해 주세요.');
      if (leads > clicks) throw Error('이 예시는 한 클릭에 문의를 한 번만 셉니다. 문의 수가 클릭 수보다 많아요.');
      const limit = margin * rate / 100;
      const min = limit ? Math.ceil(spend * 100 / (margin * rate)) : null;
      const summary = !spend ? '광고비가 0원이에요' : !limit ? '현재 조건으로는 광고비를 회수할 수 없어요' :
        '광고비를 회수하려면 문의 ' + format(min) + '건이 필요해요';
      return [summary, [['문의 전환율',percent(100*leads/clicks)],['문의당 비용',leads ? won(spend/leads) : '계산 불가'],['손익분기 문의당 비용',format(limit, 2) + '원']],
        !spend || !limit ? '광고비, 계약률과 건당 이익을 확인하세요.' :
        (leads >= min ? '기대 이익이 광고비 이상이에요.' : '현재보다 문의 ' + format(min-leads) + '건이 더 필요해요.') +
        (min > clicks ? ' 현재 클릭 수로는 달성할 수 없어요.' : '') + ' 입력한 계약률이 유지된다고 가정한 추정치예요.'];
    },
    repeat({buyers, recent, repeaters}) {
      if (recent > buyers) throw Error('30일이 지나지 않은 고객 수가 전체 고객 수보다 많아요.');
      const eligible = buyers - recent;
      if (repeaters > eligible) throw Error('재구매 고객은 관찰이 끝난 ' + format(eligible) + '명 안에서만 세어 주세요.');
      return [eligible ? '30일 재구매율 ' + percent(repeaters/eligible*100) : '아직 관찰을 마친 고객이 없어요',
        [['계산 대상',format(eligible) + '명'],['재구매 고객',format(repeaters) + '명']],
        eligible ? '첫 구매 고객 중 ' + format(recent) + '명을 제외하고, ' + format(repeaters) + '명을 ' + format(eligible) + '명으로 나눴어요.' : '첫 구매 후 30일이 지난 고객이 생기면 계산할 수 있어요.'];
    }
  };
  for (const box of document.querySelectorAll('[data-studio-calc]')) {
    const output = box.querySelector('[role="status"]');
    const inputs = Array.from(box.querySelectorAll('input'));
    function render() {
      const values = {};
      inputs.forEach(field => field.removeAttribute('aria-invalid'));
      try {
        for (const field of inputs) {
          if (field.type === 'checkbox') values[field.name] = field.checked;
          else if (field.type === 'radio') {
            if (field.checked) values[field.name] = Number(field.value);
          } else {
            const raw = field.value.trim();
            const v = Number(raw.replaceAll(',', ''));
            if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(raw) || v > Number(field.dataset.limit)) {
              field.setAttribute('aria-invalid','true');
              throw Error(field.getAttribute('aria-label') + ' 항목에 0부터 ' + format(Number(field.dataset.limit)) + '까지 정수를 입력하세요.');
            }
            values[field.name] = v;
          }
        }
        const [headline,rows,caption] = calculations[box.dataset.studioCalc](values);
        const title = document.createElement('strong'), list = document.createElement('dl'), note = document.createElement('span');
        title.textContent = headline;
        rows.forEach(([label,value]) => {
          const dt = document.createElement('dt'), dd = document.createElement('dd');
          dt.textContent = label; dd.textContent = value; list.append(dt,dd);
        });
        note.textContent = caption;
        output.classList.remove('needs-input');
        output.replaceChildren(title,list,note);
      } catch (err) {
        output.classList.add('needs-input');
        output.textContent = err.message;
      }
    }
    inputs.filter(el=>el.type==='text').forEach(el=>{
      el.addEventListener('focus',()=>{el.select();});
      el.addEventListener('blur',()=>{
        if (/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(el.value.trim()) && !el.hasAttribute('aria-invalid')) el.value=format(Number(el.value.replaceAll(',','')));
      });
    });
    box.addEventListener('input',render);
    box.querySelector('[data-example]').addEventListener('click',()=>{
      for (const field of inputs) {
        if (field.type==='text') field.value=field.defaultValue;
        else field.checked=field.defaultChecked;
      }
      render();
    });
    render();
    box.querySelector('[data-controls]').hidden=false;
  }
})();
