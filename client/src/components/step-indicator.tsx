interface StepIndicatorProps {
  currentStep: number;
}

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  const steps = [
    { number: 1, title: "Customer Details" },
    { number: 2, title: "Document Upload" },
    { number: 3, title: "AI Verification" },
  ];

  return (
    <div className="mb-12">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-900 mb-3">Identity Verification Process</h2>
        <p className="text-lg text-slate-600">Complete your verification in 3 simple steps</p>
      </div>
      <div className="flex items-center justify-center space-x-4 md:space-x-12">
        {steps.map((step, index) => (
          <div key={step.number} className="flex items-center">
            <div className="flex flex-col items-center">
              <div 
                className={`w-16 h-16 rounded-full flex items-center justify-center text-lg font-bold transition-all duration-300 ${
                  step.number <= currentStep
                    ? "bg-gradient-primary text-white shadow-lg transform scale-105"
                    : "bg-slate-200 text-slate-400"
                }`}
                data-testid={`step-indicator-${step.number}`}
              >
                {step.number <= currentStep ? (
                  step.number === currentStep ? (
                    step.number
                  ) : (
                    <i className="fas fa-check"></i>
                  )
                ) : (
                  step.number
                )}
              </div>
              <div className="mt-4 text-center">
                <span 
                  className={`text-sm font-semibold block ${
                    step.number <= currentStep ? "text-primary-600" : "text-slate-500"
                  }`}
                >
                  {step.title}
                </span>
                <span className="text-xs text-slate-400 mt-1 block">
                  Step {step.number}
                </span>
              </div>
            </div>
            {index < steps.length - 1 && (
              <div className={`flex-1 h-1 mx-6 rounded-full transition-all duration-300 ${
                step.number < currentStep ? "bg-gradient-primary" : "bg-slate-200"
              }`}></div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
