import { useDropzone } from 'react-dropzone';
import { toast } from 'react-hot-toast';

function FileUploader({ onFileSelected, accept = 'application/pdf', maxSize = 5 * 1024 * 1024, label = 'Upload File' }) {
  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    accept: { [accept]: [] },
    maxSize,
    multiple: false,
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        onFileSelected(acceptedFiles[0]);
      }
    }
  });

  const hasError = fileRejections.length > 0;

  return (
    <div className="w-full">
      {label && <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>}

      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
          ${isDragActive ? 'border-primary bg-blue-50' : 'border-gray-300 hover:border-primary'}
          ${hasError ? 'border-danger' : ''}`}
      >
        <input {...getInputProps()} />
        {isDragActive ? (
          <p className="text-primary">Drop the file here...</p>
        ) : (
          <p className="text-gray-600">
            Drag & drop a PDF here, or click to select
          </p>
        )}
        <p className="text-xs text-gray-400 mt-1">Max 5MB, PDF only</p>
      </div>

      {hasError && (
        <p className="text-danger text-sm mt-1">
          {fileRejections[0]?.errors[0]?.message || 'Invalid file'}
        </p>
      )}
    </div>
  );
}

export default FileUploader;
