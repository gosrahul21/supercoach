export const Button = ({ children, variant = 'primary', className = "", ...props }: any) => {
    const baseStyle = "w-full py-3 rounded-xl font-semibold flex items-center justify-center transition-colors";
    const variants = {
      primary: "bg-primary text-white hover:bg-blue-700",
      outline: "border-2 border-slate-200 text-slate-600 hover:bg-slate-50",
      danger: "bg-red-50 text-danger"
    };

    // Explicitly type the variant to avoid "any" issues with indexing
    type VariantType = keyof typeof variants;
    const selectedVariant = (variant in variants ? variant : 'primary') as VariantType;

    return (
      <button className={`${baseStyle} ${variants[selectedVariant]} ${className}`} {...props}>
        {children}
      </button>
    );

  }