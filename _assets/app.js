const find = selector => document.querySelector(selector);
const menu = find('#menu');
function toggleMenu(open) {
  find('nav').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') toggleMenu(false);
});

const tests = [
  ['Speed under load','Mark five holes of equal depth on one clamped board. Use the same bit and gear for each drill. Time each hole from first contact to the depth mark, then take the middle time.','Record / seconds per hole','<path d="M25 121a85 85 0 1 1 170 0M38 61l16 9m56-47v17m72 21-16 9M65 35l10 15m81-15-10 15"/><path stroke="#ff3636" stroke-width="8" d="M110 105l42-43"/><circle cx="110" cy="105" r="9" fill="#111"/>'],
  ['Work per charge','Start with a full battery. Repeat the same hole at a steady cadence with equal breaks between runs. Follow the tool’s cooling instructions. Stop at the first battery cutoff and note any thermal pauses.','Record / holes per charge and pack size','<rect x="22" y="34" width="166" height="80" rx="8"/><path d="M198 58v32"/><path stroke="#ff3636" stroke-width="26" stroke-linecap="butt" d="M49 48v52m38-52v52m38-52v52"/>'],
  ['Clutch control','Use matching screws and pilot holes in scrap wood. Start at the lowest clutch setting and increase until a screw sits flush. Keep that setting for ten more screws and count proud or sunken heads.','Record / flush heads out of ten','<path d="M15 66h190v65H15zM36 97h42m64 13h44M90 95h28"/><path stroke="#ff3636" d="M90 66l20 20 20-20M110 86v38m-7-22 14-6m-14 17 14-6M110 14v32m-10-10 10 10 10-10"/>']
];
document.querySelectorAll('.bench').forEach((bench, n) => {
  const tabs = [...bench.querySelectorAll('[role=tab]')];
  const panel = bench.querySelector('[role=tabpanel]');
  panel.id = 'panel-' + n;
  function show(index) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', index === i);
      tab.tabIndex = index === i ? 0 : -1;
    });
    const [title, body, note, drawing] = tests[index];
    panel.setAttribute('aria-labelledby', tabs[index].id);
    panel.innerHTML = `<svg viewBox="0 0 220 145" aria-hidden="true">${drawing}</svg><div><h3>${title}</h3><p>${body}</p><small>${note}</small></div>`;
  }
  tabs.forEach((tab, i) => {
    tab.id = 'test-' + n + '-' + i;
    tab.setAttribute('aria-controls', panel.id);
    tab.onclick = () => show(i);
    tab.onkeydown = event => {
      const next = {ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,Home:0,End:2}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      tabs[next].focus();
      show(next);
    };
  });
  show(0);
});

const dialog = find('dialog');
if (dialog) {
  find('aside button').onclick = () => find('aside').remove();
  find('.poster').onclick = () => dialog.showModal();
  find('.close').onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target === dialog && !dialog.matches(':hover')) dialog.close();
  };
  const form = find('#budget form');
  const currency = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD'});
  form.onsubmit = event => event.preventDefault();
  form.oninput = () => {
    const total = [...form.elements].reduce((sum, item) => sum + Number(item.value), 0);
    find('output').textContent = form.checkValidity() && Number.isFinite(total)
      ? currency.format(total) : 'Check your prices';
  };
  form.oninput();
}

const tools = [
  ['Drills','DeWalt DCD791','Shelf brackets and pilot holes','A compact 20V MAX drill driver with two gears. Switch to low gear for larger bits. Choose a hammer model instead for frequent masonry work.'],
  ['Drills','Makita XFD13','Wood and sheet metal','This 18V LXT drill takes round-shank bits in a half-inch chuck. Check the combined height of your battery and tool if you work inside cabinets.'],
  ['Drills','Bosch PS31','Furniture assembly','A small 12V drill for hinges and flat-pack screws. The 3/8-inch chuck limits the size of bit shanks it accepts.'],
  ['Impact drivers','Milwaukee 2953-20','Deck screws and structural fasteners','An M18 FUEL driver with a quarter-inch hex collet. Budget for impact-rated bits and start in a lower mode for smaller screws.'],
  ['Impact drivers','DeWalt DCF850','Driving screws between joists','The short body helps in narrow spaces. Allow room for the bit and fastener when checking clearance.'],
  ['Saws','Makita XSS02','Straight cuts in plywood','A 6½-inch LXT circular saw. Include a fine-tooth blade for cleaner sheet edges and a straight guide for long cuts.'],
  ['Saws','Bosch JSH180','Curved cuts in wood','An 18V jigsaw for cutouts and curves. Match a narrow T-shank blade to the radius and thickness of your stock.'],
  ['Saws','Milwaukee 2719-20','Trimming pipe and demolition','This one-handed M18 reciprocating saw fits confined spaces. Select a metal or wood blade for the job. Expect a rougher edge than a jigsaw.'],
  ['Sanders','DeWalt DCW210','Tabletops and cabinet doors','A five-inch random orbit sander with variable speed. Check the dust hose connection and disc hole pattern before buying abrasives.'],
  ['Sanders','Makita XOB01','Finishing wood before staining','An 18V LXT random orbit sander with three speeds. Use five-inch hook-and-loop discs and allow for several grits in your budget.']
];
const search = find('#search');
if (search) {
  let category = 'All';
  function render() {
    const terms = search.value.toLowerCase().trim().split(/\s+/);
    const matches = tools.filter(row => (category === 'All' || category === row[0])
      && terms.every(term => row.join(' ').toLowerCase().includes(term)));
    find('#count').textContent = matches.length ? matches.length + ' of 10 tools' : 'No matches. Try a shorter search or select All.';
    find('#results').innerHTML = matches.map(([type,name,task,notes]) =>
      `<details><summary>${name}<small>${type}</small></summary><b>${task}</b><p>${notes}</p></details>`).join('');
    for (const button of find('.filters').children) button.setAttribute('aria-pressed',button.textContent === category);
  }
  for (const name of new Set(['All', ...tools.map(row => row[0])])) {
    const button = document.createElement('button');
    button.textContent = name;
    button.onclick = () => { category = name; render(); };
    find('.filters').append(button);
  }
  search.oninput = render;
  render();
}
