/**
 * AuthLayout Component
 * Layout wrapper for authentication pages
 */


const AuthLayout = ({ children }) => {
	return (
			<div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* Left Side - Brand Section */}
      <div className="hidden lg:flex flex-col justify-center items-center  from-amber-50 to-orange-100 p-12">
        <div className="max-w-md">
          <h1 className="text-5xl font-bold text-gray-800 mb-4">Innomate</h1>
          <p className="text-xl text-gray-600">Smart Home Automation</p>
        </div>
      </div>
      
      {/* Right Side - Form Section */}
      <div className="flex items-center justify-center p-6 bg-gray-50">
        {children}
      </div>
    </div>
		
	);
};

export default AuthLayout;
