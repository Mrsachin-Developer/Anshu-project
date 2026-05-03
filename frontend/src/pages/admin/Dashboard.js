import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Layout from '../../components/shared/Layout';
import StatCard from '../../components/shared/StatCard';
import DataTable from '../../components/shared/DataTable';
import { usersAPI, classesAPI, departmentsAPI, schedulesAPI, attendanceAPI } from '../../services/api';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  present: { bg: '#dcfce7', color: '#166534' },
  absent:  { bg: '#fee2e2', color: '#991b1b' },
  late:    { bg: '#fef3c7', color: '#92400e' },
  excused: { bg: '#ede9fe', color: '#5b21b6' },
};
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function Overview() {
  const { data: usersData } = useQuery({ queryKey: ['users'], queryFn: () => usersAPI.getAll() });
  const { data: classesData } = useQuery({ queryKey: ['classes'], queryFn: () => classesAPI.getAll() });
  const { data: deptsData } = useQuery({ queryKey: ['departments'], queryFn: () => departmentsAPI.getAll() });

  const users = usersData?.data?.users || [];
  const classes = classesData?.data?.classes || [];
  const departments = deptsData?.data || [];

  const stats = {
    students: users.filter(u => u.role === 'student').length,
    faculty: users.filter(u => u.role === 'faculty').length,
    classes: classes.length,
    depts: departments.length
  };

  return (
    <div>
      <h1 style={{fontSize:28,fontWeight:800}}>Admin Dashboard</h1>
      <div style={{
        display:'grid',
        gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',
        gap:16,
        marginTop:30
      }}>
        <StatCard title="Students" value={stats.students} icon="👨‍🎓" color="#059669"/>
        <StatCard title="Faculty" value={stats.faculty} icon="👩‍🏫" color="#0891b2"/>
        <StatCard title="Classes" value={stats.classes} icon="📚" color="#7c3aed"/>
        <StatCard title="Departments" value={stats.depts} icon="🏛" color="#d97706"/>
      </div>
      <DepartmentsTable/>
    </div>
  );
}

function DepartmentsTable(){
  const qc = useQueryClient();
  const [form,setForm] = useState({name:'',code:''});
  const [open,setOpen] = useState(false);

  const { data } = useQuery({ queryKey: ['departments'], queryFn: () => departmentsAPI.getAll() });
  const departments = data?.data || [];

  const create = useMutation({
    mutationFn: () => departmentsAPI.create(form),
    onSuccess: () => {
      qc.invalidateQueries(['departments']);
      toast.success("Department added");
      setForm({name:'',code:''});
      setOpen(false);
    }
  });

  const remove = useMutation({
    mutationFn: departmentsAPI.delete,
    onSuccess: () => {
      qc.invalidateQueries(['departments']);
      toast.success("Department deleted");
    }
  });

  const cols = [
    {key:'name',label:'Name'},
    {key:'code',label:'Code'},
    {key:'_id',label:'',render:id=>(
      <button onClick={()=>remove.mutate(id)} style={{background:'#fef2f2',color:'#dc2626',border:'none',padding:'4px 12px',borderRadius:6,cursor:'pointer',fontSize:12,fontWeight:600}}>Delete</button>
    )}
  ];

  return(
    <div style={{marginTop:40}}>
      <button onClick={()=>setOpen(!open)} style={{background:'#0891b2',color:'white',border:'none',padding:'9px 18px',borderRadius:9,fontWeight:700,fontSize:13,cursor:'pointer',marginBottom:16}}>
        {open ? 'Cancel' : '+ Add Department'}
      </button>

      {open && (
        <div style={{marginTop:20,marginBottom:20,background:'#f0f9ff',border:'1px solid #bae6fd',borderRadius:12,padding:20,display:'grid',gridTemplateColumns:'1fr 1fr auto',gap:12,alignItems:'flex-end'}}>
          <div>
            <label style={{display:'block',fontSize:12,fontWeight:700,color:'#374151',marginBottom:5}}>Department Name</label>
            <input
              placeholder="e.g. Computer Science"
              value={form.name}
              onChange={e=>setForm({...form,name:e.target.value})}
              style={{width:'100%',padding:'9px 10px',border:'1.5px solid #e5e7eb',borderRadius:8,fontSize:12,boxSizing:'border-box',outline:'none'}}
            />
          </div>
          <div>
            <label style={{display:'block',fontSize:12,fontWeight:700,color:'#374151',marginBottom:5}}>Code</label>
            <input
              placeholder="e.g. CS"
              value={form.code}
              onChange={e=>setForm({...form,code:e.target.value})}
              style={{width:'100%',padding:'9px 10px',border:'1.5px solid #e5e7eb',borderRadius:8,fontSize:12,boxSizing:'border-box',outline:'none'}}
            />
          </div>
          <button onClick={()=>create.mutate()} disabled={!form.name || !form.code || create.isPending} style={{background:'#059669',color:'white',border:'none',padding:'10px 16px',borderRadius:8,fontWeight:700,fontSize:13,cursor:'pointer',height:40}}>
            Save
          </button>
        </div>
      )}

      <DataTable columns={cols} data={departments}/>
    </div>
  );
}

function ClassesPage(){
  const qc = useQueryClient();
  const [open,setOpen] = useState(false);
  const [form,setForm] = useState({
    name:'',
    code:'',
    semester:'',
    department:'',
    faculty:''
  });

  const { data: classesData } = useQuery({ queryKey: ['classes'], queryFn: () => classesAPI.getAll() });
  const { data: deptsData } = useQuery({ queryKey: ['departments'], queryFn: () => departmentsAPI.getAll() });
  const { data: usersData } = useQuery({ queryKey: ['users'], queryFn: () => usersAPI.getAll() });

  const classes = classesData?.data?.classes || [];
  const departments = deptsData?.data || [];
  const users = usersData?.data?.users || [];
  const facultyList = users.filter(u => u.role === 'faculty');

  const create = useMutation({
    mutationFn: () => classesAPI.create(form),
    onSuccess: () => {
      qc.invalidateQueries(['classes']);
      toast.success("Class created");
      setForm({name:'',code:'',semester:'',department:'',faculty:''});
      setOpen(false);
    },
    onError: (err) => {
      toast.error(err.message || 'Failed to create class');
    }
  });

  const remove = useMutation({
    mutationFn: classesAPI.delete,
    onSuccess: () => {
      qc.invalidateQueries(['classes']);
      toast.success("Class deleted");
    }
  });

  const cols = [
    {key:'name',label:'Class'},
    {key:'code',label:'Code'},
    {key:'semester',label:'Semester'},
    {key:'department',label:'Department',render:v=>v?.name || '—'},
    {key:'faculty',label:'Faculty',render:v=>v?.name || '—'},
    {key:'_id',label:'',render:id=>(
      <button onClick={()=>remove.mutate(id)} style={{background:'#fef2f2',color:'#dc2626',border:'none',padding:'4px 12px',borderRadius:6,cursor:'pointer',fontSize:12,fontWeight:600}}>Delete</button>
    )}
  ];

  return(
    <div>
      <h1 style={{fontSize:26,fontWeight:800,marginBottom:24}}>Classes</h1>
      <button onClick={()=>setOpen(!open)} style={{background:'#0891b2',color:'white',border:'none',padding:'9px 18px',borderRadius:9,fontWeight:700,fontSize:13,cursor:'pointer',marginBottom:16}}>
        {open ? 'Cancel' : '+ New Class'}
      </button>

      {open && (
        <div style={{marginTop:20,marginBottom:20,background:'#f0f9ff',border:'1px solid #bae6fd',borderRadius:12,padding:20,display:'grid',gridTemplateColumns:'1fr 1fr 1fr 1fr 1fr auto',gap:12,alignItems:'flex-end'}}>
          <div>
            <label style={{display:'block',fontSize:12,fontWeight:700,color:'#374151',marginBottom:5}}>Class Name</label>
            <input
              placeholder="e.g. Data Structures"
              value={form.name}
              onChange={e=>setForm({...form,name:e.target.value})}
              style={{width:'100%',padding:'9px 10px',border:'1.5px solid #e5e7eb',borderRadius:8,fontSize:12,boxSizing:'border-box',outline:'none'}}
            />
          </div>
          <div>
            <label style={{display:'block',fontSize:12,fontWeight:700,color:'#374151',marginBottom:5}}>Code</label>
            <input
              placeholder="e.g. CS201"
              value={form.code}
              onChange={e=>setForm({...form,code:e.target.value})}
              style={{width:'100%',padding:'9px 10px',border:'1.5px solid #e5e7eb',borderRadius:8,fontSize:12,boxSizing:'border-box',outline:'none'}}
            />
          </div>
          <div>
            <label style={{display:'block',fontSize:12,fontWeight:700,color:'#374151',marginBottom:5}}>Semester</label>
            <input
              placeholder="e.g. 3"
              value={form.semester}
              onChange={e=>setForm({...form,semester:e.target.value})}
              style={{width:'100%',padding:'9px 10px',border:'1.5px solid #e5e7eb',borderRadius:8,fontSize:12,boxSizing:'border-box',outline:'none'}}
            />
          </div>
          <div>
            <label style={{display:'block',fontSize:12,fontWeight:700,color:'#374151',marginBottom:5}}>Department</label>
            <select
              value={form.department}
              onChange={e=>setForm({...form,department:e.target.value})}
              style={{width:'100%',padding:'9px 10px',border:'1.5px solid #e5e7eb',borderRadius:8,fontSize:12,background:'white',outline:'none'}}
            >
              <option value="">Select...</option>
              {departments.map(d=>(
                <option key={d._id} value={d._id}>{d.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{display:'block',fontSize:12,fontWeight:700,color:'#374151',marginBottom:5}}>Faculty</label>
            <select
              value={form.faculty}
              onChange={e=>setForm({...form,faculty:e.target.value})}
              style={{width:'100%',padding:'9px 10px',border:'1.5px solid #e5e7eb',borderRadius:8,fontSize:12,background:'white',outline:'none'}}
            >
              <option value="">Select...</option>
              {facultyList.map(f=>(
                <option key={f._id} value={f._id}>{f.name}</option>
              ))}
            </select>
          </div>
          <button onClick={()=>create.mutate()} disabled={!form.name || !form.code || !form.faculty || create.isPending} style={{background:'#059669',color:'white',border:'none',padding:'10px 16px',borderRadius:8,fontWeight:700,fontSize:13,cursor:'pointer',height:40}}>
            Save
          </button>
        </div>
      )}

      <DataTable columns={cols} data={classes}/>
    </div>
  );
}

function AttendancePage(){
  const qc = useQueryClient();
  const [classId, setClassId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [statusMap, setStatusMap] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const { data: classesData } = useQuery({ queryKey: ['classes'], queryFn: () => classesAPI.getAll() });
  const { data: classDetail } = useQuery({ queryKey: ['class', classId], queryFn: () => classesAPI.getById(classId), enabled: !!classId });

  const classes = classesData?.data?.classes || [];
  const students = classDetail?.data?.students || [];

  const markAll = (status) => {
    const map = {};
    students.forEach(s => { map[s._id] = status; });
    setStatusMap(map);
  };

  const submit = async () => {
    if (!classId || !date) { toast.error('Select class and date'); return; }
    setSubmitting(true);
    try {
      await attendanceAPI.mark({
        classId, date,
        attendanceData: students.map(s => ({ student: s._id, status: statusMap[s._id] || 'absent' }))
      });
      toast.success('Attendance saved!');
      setStatusMap({});
      qc.invalidateQueries(['attendance']);
    } catch { toast.error('Failed to save attendance'); }
    finally { setSubmitting(false); }
  };

  const marked = Object.keys(statusMap).length;
  const total = students.length;

  return(
    <div>
      <h1 style={{fontSize:26,fontWeight:800,marginBottom:24}}>Mark Attendance</h1>
      <div style={{background:'white',borderRadius:14,padding:28,border:'1px solid #f1f5f9'}}>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginBottom:24}}>
          <div>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#374151',marginBottom:6}}>Class</label>
            <select value={classId} onChange={e=>{setClassId(e.target.value);setStatusMap({});}}
              style={{width:'100%',padding:'11px 14px',border:'1.5px solid #e5e7eb',borderRadius:9,fontSize:13,background:'white',outline:'none'}}>
              <option value="">Choose a class...</option>
              {classes.map(c=><option key={c._id} value={c._id}>{c.name} ({c.code})</option>)}
            </select>
          </div>
          <div>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#374151',marginBottom:6}}>Date</label>
            <input type="date" value={date} onChange={e=>setDate(e.target.value)}
              style={{width:'100%',padding:'11px 14px',border:'1.5px solid #e5e7eb',borderRadius:9,fontSize:13,boxSizing:'border-box',outline:'none'}}/>
          </div>
        </div>

        {students.length > 0 ? (
          <>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:16}}>
              <div style={{display:'flex',alignItems:'center',gap:10}}>
                <span style={{fontSize:13,color:'#64748b',fontWeight:500}}>Mark all:</span>
                {Object.keys(STATUS_COLORS).map(s=>(
                  <button key={s} onClick={()=>markAll(s)} style={{
                    padding:'5px 14px',borderRadius:6,border:'none',
                    background:STATUS_COLORS[s].bg,color:STATUS_COLORS[s].color,
                    fontSize:12,fontWeight:700,cursor:'pointer',textTransform:'capitalize'
                  }}>{s}</button>
                ))}
              </div>
              <span style={{fontSize:12,color:'#94a3b8'}}>{marked}/{total} marked</span>
            </div>

            <div style={{display:'flex',flexDirection:'column',gap:8,marginBottom:24,maxHeight:420,overflowY:'auto'}}>
              {students.map((s,i)=>{
                const status = statusMap[s._id];
                return(
                  <div key={s._id} style={{
                    display:'flex',alignItems:'center',justifyContent:'space-between',
                    padding:'14px 18px',background:'#f8fafc',borderRadius:10,
                    border:`1.5px solid ${status ? STATUS_COLORS[status].bg : '#f1f5f9'}`,
                    transition:'border-color 0.15s'
                  }}>
                    <div style={{display:'flex',alignItems:'center',gap:12}}>
                      <div style={{width:34,height:34,borderRadius:'50%',background:'#e2e8f0',display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,fontWeight:700,color:'#475569',flexShrink:0}}>
                        {s.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{fontSize:14,fontWeight:600,color:'#0f172a'}}>{s.name}</div>
                        <div style={{fontSize:12,color:'#94a3b8'}}>{s.rollNumber || s.email}</div>
                      </div>
                    </div>
                    <div style={{display:'flex',gap:6}}>
                      {Object.keys(STATUS_COLORS).map(st=>(
                        <button key={st} onClick={()=>setStatusMap(m=>({...m,[s._id]:st}))} style={{
                          padding:'6px 13px',borderRadius:7,
                          border:`2px solid ${status === st ? STATUS_COLORS[st].color : '#e5e7eb'}`,
                          background:status === st ? STATUS_COLORS[st].bg : 'white',
                          color:status === st ? STATUS_COLORS[st].color : '#94a3b8',
                          fontSize:12,fontWeight:700,cursor:'pointer',textTransform:'capitalize',
                          transition:'all 0.12s'
                        }}>{st}</button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <button onClick={submit} disabled={submitting} style={{
              background:submitting ? '#93c5fd' : '#0891b2',color:'white',border:'none',
              padding:'13px 28px',borderRadius:10,fontWeight:700,fontSize:15,cursor:submitting ? 'not-allowed' : 'pointer'
            }}>
              {submitting ? 'Saving...' : `Submit Attendance (${students.length} students)`}
            </button>
          </>
        ) : classId ? (
          <div style={{textAlign:'center',padding:48,color:'#94a3b8'}}>No students enrolled in this class</div>
        ) : (
          <div style={{textAlign:'center',padding:48,color:'#94a3b8'}}>Select a class to get started</div>
        )}
      </div>
    </div>
  );
}

function SchedulePage(){
  const qc = useQueryClient();
  const [open,setOpen] = useState(false);
  const [form,setForm] = useState({
    class:'',
    dayOfWeek:'Monday',
    startTime:'09:00',
    endTime:'10:00',
    room:''
  });

  const { data: classesData } = useQuery({ queryKey: ['classes'], queryFn: () => classesAPI.getAll() });
  const { data: schData } = useQuery({ queryKey: ['schedules'], queryFn: () => schedulesAPI.getAll() });
  const { data: usersData } = useQuery({ queryKey: ['users'], queryFn: () => usersAPI.getAll() });

  const classes = classesData?.data?.classes || [];
  const schedules = schData?.data || [];
  const users = usersData?.data?.users || [];
  const faculty = users.filter(u => u.role === 'faculty');

  const create = useMutation({
    mutationFn: () => schedulesAPI.create({...form, faculty: form.faculty || faculty[0]?._id}),
    onSuccess: () => {
      qc.invalidateQueries(['schedules']);
      toast.success("Schedule created");
      setForm({class:'',dayOfWeek:'Monday',startTime:'09:00',endTime:'10:00',room:'',faculty:''});
      setOpen(false);
    },
    onError: (err) => {
      toast.error(err.message || 'Failed to create schedule');
    }
  });

  const remove = useMutation({
    mutationFn: schedulesAPI.delete,
    onSuccess: () => {
      qc.invalidateQueries(['schedules']);
      toast.success("Deleted");
    }
  });

  const cols = [
    {key:'class',label:'Class',render:v=>v?.name || '—'},
    {key:'faculty',label:'Faculty',render:v=>v?.name || '—'},
    {key:'dayOfWeek',label:'Day'},
    {key:'startTime',label:'Start'},
    {key:'endTime',label:'End'},
    {key:'room',label:'Room',render:v=>v || 'TBD'},
    {key:'_id',label:'',render:id=>(
      <button onClick={()=>remove.mutate(id)} style={{background:'#fef2f2',color:'#dc2626',border:'none',padding:'4px 12px',borderRadius:6,cursor:'pointer',fontSize:12,fontWeight:600}}>Delete</button>
    )}
  ];

  return(
    <div>
      <h1 style={{fontSize:26,fontWeight:800,marginBottom:24}}>Class Schedule</h1>
      <button onClick={()=>setOpen(!open)} style={{background:'#0891b2',color:'white',border:'none',padding:'9px 18px',borderRadius:9,fontWeight:700,fontSize:13,cursor:'pointer',marginBottom:16}}>
        {open ? 'Cancel' : '+ Add Schedule'}
      </button>

      {open && (
        <div style={{marginTop:20,marginBottom:20,background:'#f0f9ff',border:'1px solid #bae6fd',borderRadius:12,padding:20,display:'grid',gridTemplateColumns:'repeat(6, 1fr) auto',gap:12,alignItems:'flex-end'}}>
          <div>
            <label style={{display:'block',fontSize:12,fontWeight:700,color:'#374151',marginBottom:5}}>Class</label>
            <select value={form.class} onChange={e=>setForm(f=>({...f,class:e.target.value}))}
              style={{padding:'9px 10px',border:'1.5px solid #e5e7eb',borderRadius:8,fontSize:12,width:'100%',background:'white',outline:'none'}}>
              <option value="">Select...</option>
              {classes.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label style={{display:'block',fontSize:12,fontWeight:700,color:'#374151',marginBottom:5}}>Faculty</label>
            <select value={form.faculty} onChange={e=>setForm(f=>({...f,faculty:e.target.value}))}
              style={{padding:'9px 10px',border:'1.5px solid #e5e7eb',borderRadius:8,fontSize:12,width:'100%',background:'white',outline:'none'}}>
              <option value="">Select...</option>
              {faculty.map(f=><option key={f._id} value={f._id}>{f.name}</option>)}
            </select>
          </div>
          <div>
            <label style={{display:'block',fontSize:12,fontWeight:700,color:'#374151',marginBottom:5}}>Day</label>
            <select value={form.dayOfWeek} onChange={e=>setForm(f=>({...f,dayOfWeek:e.target.value}))}
              style={{padding:'9px 10px',border:'1.5px solid #e5e7eb',borderRadius:8,fontSize:12,width:'100%',background:'white',outline:'none'}}>
              {DAYS.map(d=><option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          {[['startTime','Start'],['endTime','End'],['room','Room']].map(([key,label])=>(
            <div key={key}>
              <label style={{display:'block',fontSize:12,fontWeight:700,color:'#374151',marginBottom:5}}>{label}</label>
              <input type={key.includes('Time') ? 'time' : 'text'} value={form[key]} onChange={e=>setForm(f=>({...f,[key]:e.target.value}))}
                placeholder={key === 'room' ? 'e.g. B204' : ''}
                style={{padding:'9px 10px',border:'1.5px solid #e5e7eb',borderRadius:8,fontSize:12,width:'100%',boxSizing:'border-box',outline:'none'}}/>
            </div>
          ))}
          <button onClick={()=>create.mutate()} disabled={!form.class || create.isPending}
            style={{background:'#059669',color:'white',border:'none',padding:'10px 16px',borderRadius:8,fontWeight:700,fontSize:13,cursor:'pointer',height:40}}>
            Save
          </button>
        </div>
      )}

      <DataTable columns={cols} data={schedules}/>
    </div>
  );
}

export default function AdminDashboard(){
  return(
    <Layout>
      <Routes>
        <Route index element={<Overview/>}/>
        <Route path="departments" element={<DepartmentsTable/>}/>
        <Route path="classes" element={<ClassesPage/>}/>
        <Route path="attendance" element={<AttendancePage/>}/>
        <Route path="schedule" element={<SchedulePage/>}/>
      </Routes>
    </Layout>
  );
}
