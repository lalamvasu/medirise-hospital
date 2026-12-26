(function(){
  var KEY='medirise_enquiries_v1';
  var AUTH='medirise_desk_auth_v1';
  var SAMPLES=[
    {id:'ENQ-1042',name:'Ramesh Kumar (Sample)',phone:'+91 98480 11223',department:'Cardiology & Heart Care',preferredDate:'2026-12-27',notes:'Routine ECG and blood pressure consultation.',staffNote:'Morning slot 10:30 AM offered',status:'Confirmed',source:'Sample Demo',createdAt:'Today, 09:40 AM'},
    {id:'ENQ-1041',name:'Lakshmi Devi (Sample)',phone:'+91 97012 44556',department:'General Medicine & Internal Care',preferredDate:'2026-12-26',notes:'Fever and general health checkup.',staffNote:'',status:'New',source:'Sample Demo',createdAt:'Today, 10:15 AM'},
    {id:'ENQ-1040',name:'Srinivas Rao (Sample)',phone:'+91 99890 77889',department:'Orthopedics & Joint Care',preferredDate:'2026-12-28',notes:'Knee pain follow-up consultation.',staffNote:'Called once — asked to call back at 4 PM',status:'Called',source:'Sample Demo',createdAt:'Yesterday, 05:20 PM'},
    {id:'ENQ-1039',name:'Anitha Reddy (Sample)',phone:'+91 94401 33445',department:'Pediatrics & Child Health',preferredDate:'2026-12-25',notes:'Child immunization schedule enquiry.',staffNote:'Consultation completed',status:'Visited',source:'Sample Demo',createdAt:'Yesterday, 11:05 AM'}
  ];

  function load(){
    try{
      var raw=JSON.parse(localStorage.getItem(KEY)||'null');
      if(Array.isArray(raw)&&raw.length){
        var hasSamples=raw.some(function(x){return x.source==='Sample Demo';});
        if(!hasSamples)return raw.concat(SAMPLES);
        return raw;
      }
    }catch(e){}
    localStorage.setItem(KEY,JSON.stringify(SAMPLES));
    return SAMPLES.slice();
  }
  function save(list){try{localStorage.setItem(KEY,JSON.stringify(list));}catch(e){}}

  var rowsEl=document.getElementById('enquiryRows');
  var emptyEl=document.getElementById('emptyState');
  var searchEl=document.getElementById('searchInput');
  var deptEl=document.getElementById('deptFilter');
  var statusEl=document.getElementById('statusFilter');
  var list=load();

  function statusClass(st){return 'status-select st-'+st.replace(/\s+/g,'');}
  function cleanDigits(p){return String(p||'').replace(/\D/g,'');}

  function updateKpis(){
    document.getElementById('kpiTotal').textContent=String(list.length);
    document.getElementById('kpiNew').textContent=String(list.filter(function(x){return x.status==='New';}).length);
    document.getElementById('kpiConfirmed').textContent=String(list.filter(function(x){return x.status==='Confirmed';}).length);
    document.getElementById('kpiVisited').textContent=String(list.filter(function(x){return x.status==='Visited';}).length);
  }

  function render(){
    updateKpis();
    var q=(searchEl.value||'').trim().toLowerCase();
    var d=deptEl.value;
    var st=statusEl.value;
    var filtered=list.filter(function(item){
      if(st!=='ALL'&&item.status!==st)return false;
      if(d&&item.department!==d)return false;
      if(q){
        var hay=(item.name+' '+item.phone+' '+item.department+' '+item.notes+' '+(item.staffNote||'')).toLowerCase();
        if(hay.indexOf(q)===-1)return false;
      }
      return true;
    });
    rowsEl.textContent='';
    emptyEl.hidden=filtered.length>0;
    filtered.forEach(function(item){
      var tr=document.createElement('tr');

      var td1=document.createElement('td');
      var nm=document.createElement('span');nm.className='p-name';nm.textContent=item.name;
      var ph=document.createElement('span');ph.className='p-meta';ph.textContent=item.phone+' · '+item.createdAt;
      var src=document.createElement('span');src.className='src-tag'+(item.source==='Live Form Entry'?' src-live':'');src.textContent=item.source+' ('+item.id+')';
      td1.appendChild(nm);td1.appendChild(ph);td1.appendChild(src);

      var td2=document.createElement('td');
      var dp=document.createElement('span');dp.className='p-name';dp.textContent=item.department;
      var dt=document.createElement('span');dt.className='p-meta';dt.textContent='Preferred: '+(item.preferredDate||'Flexible');
      td2.appendChild(dp);td2.appendChild(dt);

      var td3=document.createElement('td');
      var nt=document.createElement('span');nt.className='p-meta';nt.textContent=item.notes||'—';
      var inp=document.createElement('input');inp.className='staff-note-input';inp.type='text';inp.placeholder='Add receptionist follow-up note...';inp.value=item.staffNote||'';
      inp.addEventListener('change',function(){item.staffNote=inp.value;save(list);});
      td3.appendChild(nt);td3.appendChild(inp);

      var td4=document.createElement('td');
      var sel=document.createElement('select');sel.className=statusClass(item.status);
      ['New','Called','Confirmed','Visited','No Response'].forEach(function(optVal){
        var o=document.createElement('option');o.value=optVal;o.textContent=optVal;if(optVal===item.status)o.selected=true;sel.appendChild(o);
      });
      sel.addEventListener('change',function(){item.status=sel.value;sel.className=statusClass(item.status);save(list);updateKpis();});
      td4.appendChild(sel);

      var td5=document.createElement('td');
      var act=document.createElement('div');act.className='act-row';
      var digits=cleanDigits(item.phone);
      var callA=document.createElement('a');callA.className='act-btn act-call';callA.href='tel:+'+(digits||'919000000000');callA.textContent='Call';
      var waA=document.createElement('a');waA.className='act-btn act-wa';waA.target='_blank';waA.rel='noopener noreferrer';
      waA.href='https://wa.me/'+(digits.length===10?'91'+digits:digits||'919000000000')+'?text='+encodeURIComponent('Hello '+item.name+', this is Medirise Hospital reception regarding your '+item.department+' appointment request.');
      waA.textContent='WhatsApp';
      act.appendChild(callA);act.appendChild(waA);
      td5.appendChild(act);

      tr.appendChild(td1);tr.appendChild(td2);tr.appendChild(td3);tr.appendChild(td4);tr.appendChild(td5);
      rowsEl.appendChild(tr);
    });
  }

  // Login Gate
  var loginView=document.getElementById('loginView'),deskApp=document.getElementById('deskApp');
  function showDesk(){loginView.hidden=true;deskApp.hidden=false;list=load();render();}
  if(sessionStorage.getItem(AUTH)==='1'){showDesk();}
  document.getElementById('loginForm').addEventListener('submit',function(e){e.preventDefault();sessionStorage.setItem(AUTH,'1');showDesk();});
  document.getElementById('logoutBtn').addEventListener('click',function(){sessionStorage.removeItem(AUTH);deskApp.hidden=true;loginView.hidden=false;});

  // Sidebar & Filters
  document.querySelectorAll('.side-link').forEach(function(btn){
    btn.addEventListener('click',function(){
      document.querySelectorAll('.side-link').forEach(function(b){b.classList.remove('active');});
      btn.classList.add('active');
      statusEl.value=btn.dataset.filter;
      render();
    });
  });
  searchEl.addEventListener('input',render);
  deptEl.addEventListener('change',render);
  statusEl.addEventListener('change',render);

  // Walk-In Panel
  var wPanel=document.getElementById('walkinPanel');
  document.getElementById('openWalkinBtn').addEventListener('click',function(){wPanel.hidden=false;});
  document.getElementById('closeWalkinBtn').addEventListener('click',function(){wPanel.hidden=true;});
  document.getElementById('walkinForm').addEventListener('submit',function(e){
    e.preventDefault();
    var name=document.getElementById('wName').value.trim(),phone=document.getElementById('wPhone').value.trim(),dept=document.getElementById('wDept').value;
    if(!name||!phone||!dept)return;
    list.unshift({id:'ENQ-'+Date.now().toString().slice(-5),name:name,phone:phone,department:dept,preferredDate:document.getElementById('wDate').value||'Today',notes:document.getElementById('wNotes').value.trim()||'Logged by reception desk.',staffNote:'',status:'New',source:'Reception Entry',createdAt:new Date().toLocaleString()});
    save(list);render();e.target.reset();wPanel.hidden=true;
  });

  // CSV Export & Reset
  document.getElementById('exportCsvBtn').addEventListener('click',function(){
    var headers=['ID','Patient Name','Phone','Department','Preferred Date','Status','Patient Notes','Staff Note','Source','Submitted'];
    var csv=[headers.join(',')].concat(list.map(function(x){
      return [x.id,x.name,x.phone,x.department,x.preferredDate,x.status,x.notes,x.staffNote||'',x.source,x.createdAt].map(function(v){return '"'+String(v||'').replace(/"/g,'""')+'"';}).join(',');
    })).join('\n');
    var blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});
    var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='medirise-enquiries.csv';a.click();
  });
  document.getElementById('resetDemoBtn').addEventListener('click',function(){
    list=SAMPLES.slice();save(list);render();
  });
})();