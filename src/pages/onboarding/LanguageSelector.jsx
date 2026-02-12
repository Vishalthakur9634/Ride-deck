import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';

const languages = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Español' },
    { code: 'pt', name: 'Português' },
    { code: 'ru', name: 'Русский' },
    { code: 'fr', name: 'Français' },
];

const LanguageSelector = () => {
    const navigate = useNavigate();
    const [selected, setSelected] = useState('en');

    const handleContinue = () => {
        // Save language preference logic here
        navigate('/onboarding/intro');
    };

    return (
        <div className="min-h-screen bg-white text-[#1D1D1D] p-6 flex flex-col safe-area-bottom">
            <div className="flex-1">
                <h1 className="text-3xl font-bold mb-2 mt-10">Choose language</h1>
                <p className="text-[#8E8E8E] mb-8">Select your preferred language for the app.</p>

                <div className="space-y-4">
                    {languages.map((lang) => (
                        <button
                            key={lang.code}
                            onClick={() => setSelected(lang.code)}
                            className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${selected === lang.code
                                    ? 'border-[#75C058] bg-[#75C058]/5'
                                    : 'border-zinc-100 bg-white hover:bg-zinc-50'
                                }`}
                        >
                            <span className={`text-lg font-medium ${selected === lang.code ? 'text-[#75C058]' : 'text-black'}`}>
                                {lang.name}
                            </span>
                            {selected === lang.code && <Check className="text-[#75C058]" />}
                        </button>
                    ))}
                </div>
            </div>

            <button
                onClick={handleContinue}
                className="w-full bg-[#75C058] text-white py-4 rounded-2xl font-bold text-lg active:scale-[0.98] transition-transform"
            >
                Continue
            </button>
        </div>
    );
};

export default LanguageSelector;
