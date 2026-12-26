(function(){
  var KEY='medirise_enquiries_v1';
  var AUTH='medirise_desk_auth_v1';
  var SAMPLES=[
    {id:'ENQ-1042',name:'Ramesh Kumar',phone:'+91 98480 11223',department:'Cardiology & Heart Care',preferredDate:'2026-12-27',notes:'Routine ECG and blood pressure consultation.',staffNote:'Morning slot 10:30 AM confirmed.',status:'Confirmed',source:'Sample',createdAt:'Today'},
    {id:'ENQ-1041',name:'Lakshmi Devi',phone:'+91 97012 44556',department:'General Medicine & Internal Care',preferredDate:'2026-12-26',notes:'Fever and general health checkup.',staffNote:'',status:'New',source:'Sample',createdAt:'Today'},
    {id:'ENQ-1040',name:'Srinivas Rao',phone:'+91 99890 77889',department:'Orthopedics & Joint Care',preferredDate:'2026-12-28',notes:'Knee pain follow-up consultation.',staffNote:'Called once — follow up at 4 PM.',status:'Called',source:'Sample',createdAt:'Yesterday'},
    {id:'ENQ-1039',name:'Anitha Reddy',phone:'+91 94401 33445',department:'Pediatrics & Child Health',preferredDate:'2026-12-25',notes:'Child immunization schedule enquiry.',staffNote:'Visited and completed.',status:'Visited',source:'Sample',createdAt:'Yesterday'}
  ];

  function load(){
    try{
      var raw=JSON.parse(localStorage.getItem(KEY)||'null');
      if(Array.isArray(raw)&&raw.length)return raw;
    }catch(e){}
    localStorage.setItem(KEY,JSON.stringify(SAMPLES));
    return SAMPLES.slice();
  }
  function save(arr){try{localStorage.setItem(KEY,JSON.stringify(arr));}catch(e){}}
  function stClass(st){return 'status-select st-'+st.replace(/\s+/g,'');}
  function digits(p){return String(p||'').replace(/\D/g,'');}

  var list=load();
  var activeFilter='ALL';
  var activeItem=null;
  var rowsEl=document.getElementById('enquiryRows');
  var emptyEl=document.getElementById('emptyState');
  var searchEl=document.getElementById('searchInput');

  function updateCounts(){
    document.getElementById('cntAll').textContent=String(list.length);
    document.getElementById('cntNew').textContent=String(list.filter(function(x){return x.status==='New';}).length);
    document.getElementById('cntCalled').textContent=String(list.filter(function(x){return x.status==='Called';}).length);
    document.getElementById('cntConfirmed').textContent=String(list.filter(function(x){return x.status==='Confirmed';}).length);
    document.getElementById('cntVisited').textContent=String(list.filter(function(x){return x.status==='Visited';}).length);
  }

  function openModal(item){
    activeItem=item;
    document.getElementById('mName').textContent=item.name;
    document.getElementById('mMeta').textContent=item.phone+' · '+item.createdAt;
    document.getElementById('mDept').textContent=item.department;
    document.getElementById('mDate').textContent=item.preferredDate||'Flexible';
    document.getElementById('mNotes').textContent=item.notes||'—';
    var ms=document.getElementById('mStatus');
    ms.value=item.status;ms.className=stClass(item.status);
    document.getElementById('mStaffNote').value=item.staffNote||'';
    var d=digits(item.phone);
    document.getElementById('mCall').href='tel:+'+(d||'919000000000');
    document.getElementById('mWa').href='https://wa.me/'+(d.length===10?'91'+d:d||'919000000000')+'?text='+encodeURIComponent('Hello '+item.name+', this is Medirise Hospital reception regarding your '+item.department+' appointment.');
    document.getElementById('detailModal').hidden=false;
  }

  function render(){
    updateCounts();
    var q=(searchEl.value||'').trim().toLowerCase();
    var filtered=list.filter(function(item){
      if(activeFilter!=='ALL'&&item.status!==activeFilter)return false;
      if(q&&(item.name+' '+item.phone+' '+item.department).toLowerCase().indexOf(q)===-1)return false;
      return true;
    });
    rowsEl.textContent='';
    emptyEl.hidden=filtered.length>0;
    filtered.forEach(function(item){
      var tr=document.createElement('tr');

      var td1=document.createElement('td');
      var nm=document.createElement('span');nm.className='p-name';nm.textContent=item.name;
      var ph=document.createElement('span');ph.className='p-sub';ph.textContent=item.phone;
      td1.appendChild(nm);td1.appendChild(ph);

      var td2=document.createElement('td');
      var dp=document.createElement('span');dp.className='p-name';dp.textContent=item.department;
      var dt=document.createElement('span');dt.className='p-sub';dt.textContent=item.preferredDate||'Flexible';
      td2.appendChild(dp);td2.appendChild(dt);

      var td3=document.createElement('td');
      var sel=document.createElement('select');sel.className=stClass(item.status);
      ['New','Called','Confirmed','Visited','No Response'].forEach(function(v){
        var o=document.createElement('option');o.value=v;o.textContent=v;if(v===item.status)o.selected=true;sel.appendChild(o);
      });
      sel.addEventListener('change',function(){item.status=sel.value;sel.className=stClass(item.status);save(list);updateCounts();});
      td3.appendChild(sel);

      var td4=document.createElement('td');td4.className='col-right';
      var vb=document.createElement('button');vb.type='button';vb.className='btn btn-outline';vb.textContent='View';
      vb.addEventListener('click',function(){openModal(item);});
      td4.appendChild(vb);

      tr.appendChild(td1);tr.appendChild(td2);tr.appendChild(td3);tr.appendChild(td4);
      rowsEl.appendChild(tr);
    });
  }

  var loginView=document.getElementById('loginView'),deskApp=document.getElementById('deskApp');
  function showDesk(){loginView.hidden=true;deskApp.hidden=false;list=load();render();}
  if(sessionStorage.getItem(AUTH)==='1')showDesk();
  document.getElementById('loginForm').addEventListener('submit',function(e){e.preventDefault();sessionStorage.setItem(AUTH,'1');showDesk();});
  document.getElementById('logoutBtn').addEventListener('click',function(){sessionStorage.removeItem(AUTH);deskApp.hidden=true;loginView.hidden=false;});

  document.querySelectorAll('.tab').forEach(function(t){
    t.addEventListener('click',function(){
      document.querySelectorAll('.tab').forEach(function(x){x.classList.remove('active');});
      t.classList.add('active');activeFilter=t.dataset.filter;render();
    });
  });
  searchEl.addEventListener('input',render);

  var wPanel=document.getElementById('walkinPanel');
  document.getElementById('openWalkinBtn').addEventListener('click',function(){wPanel.hidden=!wPanel.hidden;});
  document.getElementById('closeWalkinBtn').addEventListener('click',function(){wPanel.hidden=true;});
  document.getElementById('walkinForm').addEventListener('submit',function(e){
    e.preventDefault();
    var name=document.getElementById('wName').value.trim(),phone=document.getElementById('wPhone').value.trim(),dept=document.getElementById('wDept').value;
    if(!name||!phone||!dept)return;
    list.unshift({id:'ENQ-'+Date.now().toString().slice(-5),name:name,phone:phone,department:dept,preferredDate:document.getElementById('wDate').value||'Today',notes:document.getElementById('wNotes').value.trim()||'Logged by reception.',staffNote:'',status:'New',source:'Reception',createdAt:'Today'});
    save(list);render();e.target.reset();wPanel.hidden=true;
  });

  var modal=document.getElementById('detailModal');
  document.getElementById('closeModalBtn').addEventListener('click',function(){modal.hidden=true;});
  modal.addEventListener('click',function(e){if(e.target===modal)modal.hidden=true;});
  document.getElementById('mStatus').addEventListener('change',function(e){e.target.className=stClass(e.target.value);});
  document.getElementById('saveDetailBtn').addEventListener('click',function(){
    if(activeItem){
      activeItem.status=document.getElementById('mStatus').value;
      activeItem.staffNote=document.getElementById('mStaffNote').value.trim();
      save(list);render();
    }
    modal.hidden=true;
  });

  document.getElementById('exportCsvBtn').addEventListener('click',function(){
    var headers=['Patient Name','Phone','Department','Preferred Date','Status','Patient Notes','Staff Note'];
    var csv=[headers.join(',')].concat(list.map(function(x){
      return [x.name,x.phone,x.department,x.preferredDate,x.status,x.notes,x.staffNote||''].map(function(v){return '"'+String(v||'').replace(/"/g,'""')+'"';}).join(',');
    })).join('\n');
    var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));a.download='medirise-enquiries.csv';a.click();
  });
  document.getElementById('resetDemoBtn').addEventListener('click',function(){list=SAMPLES.slice();save(list);render();});
})();