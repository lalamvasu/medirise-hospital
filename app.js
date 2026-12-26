(function(){
  var btn=document.querySelector('.menu-toggle'),nav=document.querySelector('.main-nav');
  if(btn&&nav){btn.addEventListener('click',function(){var open=nav.classList.toggle('open');btn.setAttribute('aria-expanded',String(open));});}
  var hdr=document.querySelector('.site-header'),topBtn=document.querySelector('.back-top');
  window.addEventListener('scroll',function(){
    var y=window.scrollY||0;
    if(hdr)hdr.classList.toggle('scrolled',y>18);
    if(topBtn)topBtn.classList.toggle('show',y>360);
  },{passive:true});
  if(topBtn)topBtn.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});});

  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});
    },{threshold:0.01,rootMargin:'0px 0px 80px 0px'});
    document.querySelectorAll('.reveal').forEach(function(el,idx){
      el.style.transitionDelay=((idx%3)*75)+'ms';
      io.observe(el);
    });
    var cio=new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(!e.isIntersecting)return;
        var el=e.target,target=parseInt(el.dataset.target,10)||0,suffix=el.dataset.suffix||'';
        var start=0,step=Math.max(1,Math.ceil(target/22));
        var timer=setInterval(function(){
          start+=step;
          if(start>=target){el.textContent=target+suffix;clearInterval(timer);}
          else{el.textContent=start+suffix;}
        },28);
        cio.unobserve(el);
      });
    },{threshold:0.2});
    document.querySelectorAll('.counter').forEach(function(c){cio.observe(c);});
  }else{
    document.querySelectorAll('.reveal').forEach(function(el){el.classList.add('in');});
  }
  var form=document.getElementById('appointmentForm'),status=document.getElementById('formStatus'),jump=document.getElementById('deskJump');
  if(form&&status){
    form.addEventListener('submit',function(ev){
      ev.preventDefault();
      var name=(document.getElementById('patientName').value||'').trim();
      var phone=(document.getElementById('patientPhone').value||'').trim();
      var dept=(document.getElementById('department').value||'').trim();
      var prefDate=(document.getElementById('preferredDate').value||'').trim()||'Flexible';
      var notes=(document.getElementById('notes').value||'').trim()||'Submitted via website appointment form.';
      if(!name||!phone||!dept){
        status.textContent='Please fill in Patient Name, Phone Number, and Department.';
        return;
      }
      try{
        var key='medirise_enquiries_v1';
        var existing=JSON.parse(localStorage.getItem(key)||'null');
        if(!Array.isArray(existing))existing=[];
        existing.unshift({
          id:'ENQ-'+Date.now().toString().slice(-5),
          name:name,
          phone:phone,
          department:dept,
          preferredDate:prefDate,
          notes:notes,
          staffNote:'',
          status:'New',
          source:'Live Form Entry',
          createdAt:new Date().toLocaleString()
        });
        localStorage.setItem(key,JSON.stringify(existing));
      }catch(e){}
      status.textContent='Demo confirmation: Thank you, '+name+'. Your appointment request for '+dept+' has been logged in the Reception Dashboard.';
      if(jump)jump.hidden=false;
      form.reset();
    });
  }
})();