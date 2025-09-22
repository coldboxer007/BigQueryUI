import React from 'react';
import { MatchResult } from '../types';
import { ChartBarIcon, BriefcaseIcon, CodeIcon, GraduationCapIcon } from './icons';
import MatchScoreChart from './MatchScoreChart';

interface JobCardProps {
  match: MatchResult;
  onViewSalary: (jobId: string) => void;
  isSelected: boolean;
}

const JobCard: React.FC<JobCardProps> = ({ match, onViewSalary, isSelected }) => {
  const scoreColor = match.matchScore > 85 ? 'text-green-400' : match.matchScore > 70 ? 'text-yellow-400' : 'text-orange-400';

  return (
    <div className={`
        bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6 
        transition-all duration-300 ease-in-out transform 
        hover:shadow-2xl hover:shadow-cyan-500/10 hover:-translate-y-1
        ${isSelected ? 'ring-2 ring-cyan-400 shadow-lg shadow-cyan-500/20' : ''}
    `}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Section: Job Details & Justifications */}
        <div className="md:col-span-2">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-xl font-bold text-cyan-300">{match.job.title}</h3>
              <p className="text-gray-400">{match.job.company} - {match.job.location}</p>
            </div>
          </div>
          <div className="mt-4 border-t border-gray-700/50 pt-4">
            <p className="text-gray-300 text-sm italic">"{match.justification}"</p>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 text-sm">
            <div className="flex items-start gap-3">
              <CodeIcon className="w-5 h-5 mt-1 text-cyan-400 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-gray-400">Skills ({match.skillsScore}%)</h4>
                <p className="text-gray-300">{match.skillsMatch}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <BriefcaseIcon className="w-5 h-5 mt-1 text-cyan-400 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-gray-400">Experience ({match.experienceScore}%)</h4>
                <p className="text-gray-300">{match.experienceMatch}</p>
              </div>
            </div>
             <div className="flex items-start gap-3">
              <GraduationCapIcon className="w-5 h-5 mt-1 text-cyan-400 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-gray-400">Education ({match.educationScore}%)</h4>
                <p className="text-gray-300">{match.educationMatch}</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Right Section: Score & Chart */}
        <div className="flex flex-col items-center justify-between">
            <div className="text-center">
                 <div className={`text-5xl font-black ${scoreColor}`}>{match.matchScore}%</div>
                 <p className="text-sm text-gray-500">Overall Match</p>
            </div>
            <div className="w-full h-40 mt-4">
                <MatchScoreChart skills={match.skillsScore} experience={match.experienceScore} education={match.educationScore} />
            </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end border-t border-gray-700/50 pt-4">
        <button
          onClick={() => onViewSalary(match.job.id)}
          className="flex items-center gap-2 bg-cyan-500/20 text-cyan-300 px-4 py-2 rounded-lg
                     hover:bg-cyan-500/40 transition-colors duration-200 border border-cyan-500/30"
        >
          <ChartBarIcon className="w-5 h-5" />
          <span>{isSelected ? 'Viewing Forecast' : 'View Salary Forecast'}</span>
        </button>
      </div>
    </div>
  );
};

export default JobCard;
