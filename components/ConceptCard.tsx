import React from 'react';
import { VideoConcept } from '../types';
import { Video, Sparkles, Copy, Aperture, Film } from 'lucide-react';

interface ConceptCardProps {
  concept: VideoConcept;
  onSelect: (concept: VideoConcept) => void;
  isSelected: boolean;
}

export const ConceptCard: React.FC<ConceptCardProps> = ({ concept, onSelect, isSelected }) => {
  return (
    <div 
      onClick={() => onSelect(concept)}
      className={`
        relative p-5 rounded-2xl cursor-pointer transition-all duration-300 border
        group hover:shadow-lg hover:shadow-purple-500/10
        ${isSelected 
          ? 'bg-purple-900/20 border-purple-500/50 ring-1 ring-purple-500/50' 
          : 'bg-zinc-900/50 border-white/5 hover:border-white/10'
        }
      `}
    >
      <div className="flex justify-between items-start mb-3">
        <h3 className={`font-semibold text-lg ${isSelected ? 'text-purple-300' : 'text-zinc-100'}`}>
          {concept.title}
        </h3>
        <span className="text-xs font-mono bg-zinc-800 text-zinc-400 px-2 py-1 rounded-md border border-white/5">
          {concept.estimatedDuration}
        </span>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-pink-400 mt-0.5 shrink-0" />
            <p className="text-sm text-zinc-300 leading-relaxed">{concept.hook}</p>
        </div>
        <div className="flex items-start gap-2">
            <Aperture className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
            <p className="text-xs text-zinc-400 leading-relaxed">{concept.cameraMovement}</p>
        </div>
      </div>

      <div className="pt-3 border-t border-white/5">
        <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium uppercase tracking-wider">
            <Film className="w-3 h-3" />
            Prompt 预览
        </div>
        <p className="mt-1 text-xs text-zinc-500 line-clamp-2 italic group-hover:text-zinc-400 transition-colors">
            "{concept.promptForVeo}"
        </p>
      </div>
      
      {isSelected && (
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-purple-500 rounded-full animate-pulse shadow-lg shadow-purple-500/50" />
      )}
    </div>
  );
};