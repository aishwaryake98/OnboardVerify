interface StepIndicatorProps {
  currentStep: number;
}

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  const steps = [
    { number: 1, title: "Customer Details" },
    { number: 2, title: "Document Upload" },
    { number: 3, title: "Verification" },
  ];

  return (
    <div className="mb-8">
      <div className="flex items-center justify-center space-x-8 mb-6">
        {steps.map((step, index) => (
          <div key={step.number} className="flex items-center">
            <div className="flex items-center">
              <div 
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step.number <= currentStep
                    ? "bg-primary-600 text-white"
                    : "bg-slate-300 text-slate-500"
                }`}
                data-testid={`step-indicator-${step.number}`}
              >
                {step.number}
              </div>
              <span 
                className={`ml-2 text-sm font-medium ${
                  step.number <= currentStep ? "text-slate-900" : "text-slate-500"
                }`}
              >
                {step.title}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div className="flex-1 h-px bg-slate-300 ml-8 mr-8"></div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
