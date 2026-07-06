import { Component } from "react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary capturo un error:", error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReload = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="container mt-5">
          <div className="alert alert-danger" role="alert">
            <h4 className="alert-heading">Ocurrio un error inesperado</h4>
            <p className="mb-2">La aplicacion no pudo renderizar esta vista.</p>
            <hr />
            <p className="mb-1"><strong>Detalle:</strong></p>
            <pre className="mb-3" style={{ whiteSpace: "pre-wrap" }}>
              {String(this.state.error)}
            </pre>
            <button className="btn btn-primary" onClick={this.handleReload}>
              Limpiar sesion y recargar
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
