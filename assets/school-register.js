// Static review register. Link to the provider for decisions and new dates.
// A listed programme is not proof of an intake or an award. Review checked 12 December 2026.
window.studyRegister = {
 checked:'12 Dec 2026',
 pathways:{all:'All study paths',computing:'Computing & IT',skills:'Technical training',teaching:'Teacher education',tourism:'Hospitality & tourism'},
 providers:{
  uwi:{
   name:'UWI Mona',full:'The University of the West Indies',path:'computing',place:'Mona · Kingston 7',kind:'University',sign:'MONA',tone:'#d1553f',
   course:'Computing at Mona',example:'Explore Computer Science and Software Engineering majors or the BSc in Information Technology.',
   programmes:'https://www.mona.uwi.edu/compsci/programmes/undergraduate',admissions:'https://www.mona.uwi.edu/apply',
   entry:['Entry requirements','https://www.mona.uwi.edu/content/entry-requirements'],
   steps:'Check the subjects needed for your chosen major before starting a Mona application.',
   aid:'https://www.mona.uwi.edu/osf/scholarships-bursaries',aidLabel:'Scholarships & bursaries',
   funding:'The second 2026/27 round closed 30 September 2026. Deadline checked 14 December. No new window verified.',
   prepare:'Match the faculty and year of study to the award. Check the referee affidavit requirements.',
   compare:'University degree pathways in IT, Computer Science and Software Engineering.',
   commute:'Two dated weekday examples serve different gates. Find the gate closest to your class.',
   trip:'Choose the correct gate. Neither timetable covers the walk to a lecture room.',
   routes:['19Ax','508']
  },
  utech:{
   name:'UTech Jamaica',full:'University of Technology, Jamaica',path:'computing',place:'Papine · 237 Old Hope Road, Kingston 6',kind:'University',sign:'PAPINE',tone:'#247199',
   course:'BSc in Computing',example:'A four-year, in-person degree with Computer Science and Information Technology majors. Choose Papine or check the Western Campus separately.',
   programmes:'https://www.utech.edu.jm/course-of-study/bachelor-of-science-in-computing/',
   admissions:'https://www.utech.edu.jm/admissions/prospective-students/prospective-undergraduate-students/',
   entry:['Other courses','https://www.utech.edu.jm/courses-of-study/'],
   steps:'The general admissions calendar and the Computing page differ. The course page says closed. Confirm the specific intake before applying.',
   aid:'https://www.utech.edu.jm/admissions/department-of-student-financing/financial-aid/scholarships-bursaries/',
   aidLabel:'Scholarships & bursaries',funding:'No current Computing award window verified.',
   prepare:'Start with the faculty list. Check programme, enrolment status, nationality and year of study for each award.',
   compare:'Four-year in-person Computing degree. Confirm the Papine intake.',
   commute:'The 508 names UTech (Papine). The 19Ax lists Papine only. Neither specifies a UTech gate.',
   trip:'Check the campus map for your entrance. A time at Papine does not include the walk to class.',
   campus:['Papine campus map','https://www.utech.edu.jm/campus-map/'],
   routes:['508','19Ax']
  },
  heart:{
   name:'HEART/NSTA Trust',full:'HEART/NSTA Trust',path:'skills',extra:'tourism',place:'Training centres across Jamaica',kind:'Vocational training',sign:'SKILLS',tone:'#167562',
   course:'Technical & vocational skills',example:'Explore hospitality, electrical or agricultural training. Filter by parish and institution to find the centre offering your course.',
   programmes:'https://programmes.heart-nsta.org/',admissions:'https://www.heart-nsta.org/applying-for-courses/',
   entry:['Applicant guide','https://www.heart-nsta.org/for-applicants/'],
   steps:'Check the course level and entry or assessment requirements. Confirm the centre and timetable for your intake.',
   aid:'https://www.heart-nsta.org/tvet-scholarships/',aidLabel:'TVET tertiary scholarship',
   funding:'The 2026 tertiary scholarship round has closed. No new round verified.',
   prepare:'This separate award covers eligible first-year technical undergraduates at accredited local institutions. Check course tuition and other costs with the selected centre.',
   compare:'Skills training by sector and level. Select a centre in the programme finder.',
   commute:'The training site varies by course. Select a parish and confirm the teaching address.',
   trip:'Start with the exact centre and session in the programme finder. Check the last trip home for evening classes.',
   routes:[]
  },
  church:{
   name:'Church Teachers’ College',full:'Church Teachers’ College',path:'teaching',place:'Mandeville · 40 Manchester Road',kind:'Teachers’ college',sign:'MANDEVILLE',tone:'#b54d43',
   course:'Teacher education',example:'Daytime BEd options include Early Childhood, Primary, Secondary and Special Education. Evening options differ.',
   programmes:'https://www.ctc.edu.jm/programmes-offered',admissions:'https://www.ctc.edu.jm/applying-to-ctc',
   entry:['Campus addresses','https://www.ctc.edu.jm/contact-us'],
   steps:'Match the programme to your session and campus. Review required supporting documents for your application.',
   aid:'https://www.ctc.edu.jm/financial-aid',aidLabel:'College financial aid',
   funding:'Alumni awards are listed. No current application window verified.',
   prepare:'Check the eligibility terms of the named award. Student loans listed separately must be repaid.',
   compare:'Education degree with a choice of teaching specialisms and sessions.',
   commute:'Check whether your class meets in Mandeville or Brown’s Town. No local route verified here.',
   trip:'Confirm Mandeville or Brown’s Town and the class end time before choosing transport.',
   campus:['Check the campus address','https://www.ctc.edu.jm/contact-us'],routes:[]
  },
  mbcc:{
   name:'Montego Bay Community College',full:'Montego Bay Community College',path:'tourism',place:'Montego Bay · Alice Eldemire Drive',kind:'Community college',sign:'MONTEGO BAY',tone:'#126e7f',
   course:'Hospitality & tourism',example:'Explore the Associate of Science in Hospitality and Tourism Management. Check the separate entry rules for the bachelor’s degree.',
   programmes:'https://mbcc.edu.jm/faculties/hospitality-tourism-creative-studies/',admissions:'https://mbcc.edu.jm/how-to-apply/',
   entry:['College campuses','https://mbcc.edu.jm/campuses/'],
   steps:'Check the teaching campus and entry route. The college recommends desktop view for the application on a phone.',
   aid:'https://mbcc.edu.jm/scholarships/',aidLabel:'College scholarships',
   funding:'The listings include past awards. No current window verified for this pathway.',
   prepare:'Check the academic year, subject and supporting documents on each listing before relying on it.',
   compare:'Associate degree with a separate route to a bachelor’s in hospitality and tourism.',
   commute:'Check the assigned site. The college lists Montego Bay and Frome in Westmoreland.',
   trip:'Verify the campus for your chosen programme. A route to Montego Bay does not confirm transport to Frome.',
   campus:['See campus locations','https://mbcc.edu.jm/campuses/'],routes:[]
  }
 },
 directory:'https://jutc.gov.jm/bus-routes-guide/',notices:'https://jutc.gov.jm/news/',
 weekend:'https://jutc.gov.jm/wp-content/uploads/jutc-schedules/Schedule_73Ax.pdf',
 // Selected timepoints in travel order, Jamaica local time. No interpolated stops.
 journeys:{
  '19Ax':{
   origin:'Greater Portmore',gate:'UWI Back Gate',point:'Papine',via:'via Monza',from:'2026-08-26',until:'2026-12-15',
   pdf:'https://jutc.gov.jm/wp-content/uploads/jutc-schedules/Schedule_19Ax.pdf',
   out:[['Greater Portmore','6:10 am'],['Half-Way Tree','6:45 am'],['Papine','7:11 am'],['UWI Back Gate','7:15 am']],
   back:[['UWI Back Gate','4:00 pm'],['Papine','4:15 pm'],['Half-Way Tree','4:56 pm'],['Greater Portmore','5:54 pm']]
  },
  '508':{
   origin:'Old Harbour',gate:'UWI Front Gate',point:'UTech (Papine)',via:'via Spanish Town',from:'2026-08-26',until:'2026-12-15',
   pdf:'https://jutc.gov.jm/wp-content/uploads/jutc-schedules/Schedule_508.pdf',
   out:[['Old Harbour','5:15 am'],['Spanish Town','6:02 am'],['Half-Way Tree','7:02 am'],['UTech (Papine)','7:27 am'],['UWI Front Gate','7:37 am']],
   back:[['UWI Front Gate','4:00 pm'],['UTech (Papine)','4:08 pm'],['Half-Way Tree','4:33 pm'],['Spanish Town','5:48 pm'],['Old Harbour','6:42 pm']]
  }
 }
};
