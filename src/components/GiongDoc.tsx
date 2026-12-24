import React from 'react';
import { speakEnglish, useVoiceGender } from '../utils/speech';

/** Chọn giọng đọc nữ hoặc nam; bấm là nghe thử ngay */
export const GiongDoc: React.FC<{ thu?: string }> = ({ thu = 'Biology' }) => {
  const [giong, setGiong] = useVoiceGender();
  return (
    <div className="nhom" role="group" aria-label="Giọng đọc tiếng Anh">
        {(['female', 'male'] as const).map(g => (
          <button key={g} aria-pressed={giong === g} onClick={() => { setGiong(g); speakEnglish(thu, g); }}>{g === 'female' ? 'Giọng nữ' : 'Giọng nam'}</button>
        ))}
    </div>
  );
};
