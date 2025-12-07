import React from 'react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip, TooltipProps } from 'recharts';
import { GrowthMetrics, ReflectionNote } from '../types';
import { TrendingUp, Activity, HelpCircle } from 'lucide-react';

interface MetricsDashboardProps {
  currentMetrics: GrowthMetrics;
  recentNotes: ReflectionNote[];
}

const MetricsDashboard: React.FC<MetricsDashboardProps> = ({ currentMetrics, recentNotes }) => {
  
  // Get latest evidence if available
  const latestEvidence = recentNotes.length > 0 ? recentNotes[recentNotes.length - 1].metrics_evidence : null;

  // Transform metrics object to array for Recharts
  const data = [
    { subject: 'Research Question', key: 'researchQuestionClarity', A: currentMetrics.researchQuestionClarity, fullMark: 5, evidence: latestEvidence?.researchQuestionClarity },
    { subject: 'Planning', key: 'projectPlanning', A: currentMetrics.projectPlanning, fullMark: 5, evidence: latestEvidence?.projectPlanning },
    { subject: 'Time Mgmt', key: 'timeManagement', A: currentMetrics.timeManagement, fullMark: 5, evidence: latestEvidence?.timeManagement },
    { subject: 'Reflection', key: 'reflectionDepth', A: currentMetrics.reflectionDepth, fullMark: 5, evidence: latestEvidence?.reflectionDepth },
    { subject: 'Literature', key: 'litReviewUnderstanding', A: currentMetrics.litReviewUnderstanding, fullMark: 5, evidence: latestEvidence?.litReviewUnderstanding },
    { subject: 'Methodology', key: 'methodologicalConfidence', A: currentMetrics.methodologicalConfidence, fullMark: 5, evidence: latestEvidence?.methodologicalConfidence },
    { subject: 'Tech Skills', key: 'technicalSkills', A: currentMetrics.technicalSkills, fullMark: 5, evidence: latestEvidence?.technicalSkills },
    { subject: 'Resilience', key: 'emotionalResilience', A: currentMetrics.emotionalResilience, fullMark: 5, evidence: latestEvidence?.emotionalResilience },
    { subject: 'Prob Solving', key: 'problemSolving', A: currentMetrics.problemSolving, fullMark: 5, evidence: latestEvidence?.problemSolving },
    { subject: 'Comm Clarity', key: 'communicationClarity', A: currentMetrics.communicationClarity, fullMark: 5, evidence: latestEvidence?.communicationClarity },
  ];

  // Custom Tooltip for Radar Chart
  const CustomRadarTooltip = ({ active, payload }: TooltipProps<number, string>) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-slate-200 shadow-lg rounded-lg max-w-[200px]">
          <p className="font-bold text-indigo-700 text-sm mb-1">{dataPoint.subject}</p>
          <p className="text-slate-800 font-semibold mb-2">Score: {dataPoint.A}/5</p>
          {dataPoint.evidence ? (
             <p className="text-xs text-slate-500 italic border-t border-slate-100 pt-1">"{dataPoint.evidence}"</p>
          ) : (
             <p className="text-xs text-slate-400">No recent evidence found.</p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <TrendingUp className="text-indigo-600" />
          Growth Tracker
        </h2>
        <p className="text-slate-500 text-sm mt-1">AI-assessed competence across key thesis dimensions (0-5 scale).</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar Chart */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 h-[400px]">
          <h3 className="font-semibold text-slate-700 mb-4 text-center">Current Competency Profile</h3>
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10 }} />
              <PolarRadiusAxis angle={30} domain={[0, 5]} tick={false} axisLine={false} />
              <Radar
                name="Current Level"
                dataKey="A"
                stroke="#4f46e5"
                strokeWidth={2}
                fill="#6366f1"
                fillOpacity={0.4}
              />
              <Tooltip content={<CustomRadarTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Insights / Evidence */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col h-[400px]">
           <h3 className="font-semibold text-slate-700 mb-4 flex items-center gap-2">
            <Activity size={18} className="text-emerald-500" />
            Recent Tracking Evidence
           </h3>
           <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
             {recentNotes.length === 0 ? (
               <p className="text-slate-400 italic text-center mt-10">Start chatting to generate metrics data.</p>
             ) : (
               [...recentNotes].reverse().slice(0, 5).map((note) => (
                 <div key={note.id} className="text-sm border-l-2 border-indigo-200 pl-3 py-1">
                   <div className="flex justify-between items-start mb-1">
                     <span className="font-medium text-slate-700">{new Date(note.timestamp).toLocaleDateString()}</span>
                     <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded-full text-slate-500 uppercase tracking-wider">{note.emotional_tone}</span>
                   </div>
                   <p className="text-slate-600 line-clamp-2">{note.summary}</p>
                   {note.learning.length > 0 && (
                     <p className="text-xs text-emerald-600 mt-1 font-medium">✨ Learned: {note.learning[0]}</p>
                   )}
                 </div>
               ))
             )}
           </div>
        </div>
      </div>
      
      {/* Metrics Breakdown Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {data.map((item) => (
          <div key={item.subject} className="group relative bg-white p-3 rounded-lg border border-slate-100 shadow-sm flex flex-col items-center text-center hover:border-indigo-300 transition-colors">
            
            {/* Tooltip on Hover */}
            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-48 bg-slate-800 text-white text-xs rounded p-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 shadow-xl">
               <p className="font-bold mb-1">Evidence:</p>
               <p className="italic opacity-90">{item.evidence || "No recent data available."}</p>
               <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
            </div>

            <span className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-1 flex items-center gap-1">
                {item.subject}
                {item.evidence && <HelpCircle size={10} className="text-indigo-400" />}
            </span>
            <div className="relative w-12 h-12 flex items-center justify-center">
              <svg className="absolute w-full h-full transform -rotate-90">
                <circle cx="24" cy="24" r="20" stroke="#f1f5f9" strokeWidth="4" fill="transparent" />
                <circle 
                  cx="24" 
                  cy="24" 
                  r="20" 
                  stroke={item.A >= 4 ? '#10b981' : item.A >= 3 ? '#6366f1' : '#f59e0b'} 
                  strokeWidth="4" 
                  fill="transparent" 
                  strokeDasharray={125.6} 
                  strokeDashoffset={125.6 - (125.6 * item.A) / 5} 
                  strokeLinecap="round"
                />
              </svg>
              <span className="text-sm font-bold text-slate-700">{item.A}/5</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MetricsDashboard;
