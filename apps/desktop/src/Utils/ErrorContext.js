import { createContext, useState, useContext } from "react";

const ErrorContext = createContext();

export function ErrorProvider({ children }) {
	const [hasError, setHasError] = useState(false);

	const showError = () => {
		setHasError(true);
	};

	const hideError = () => {
		setHasError(false);
	};

	return (
		<ErrorContext.Provider value={{ hasError, showError, hideError }}>
			{children}
		</ErrorContext.Provider>
	);
}

export function useError() {
	return useContext(ErrorContext);
}
