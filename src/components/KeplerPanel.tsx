import { useState } from 'react';
import { Upload, FileText, Map } from 'lucide-react';
// Temporarily disable Kepler.gl to avoid version conflicts
// import { useDispatch } from 'react-redux';
// import { addDataToMap } from '@kepler.gl/actions';
import { load } from '@loaders.gl/core';
import { CSVLoader } from '@loaders.gl/csv';
import { JSONLoader } from '@loaders.gl/json';

export default function KeplerPanel() {
  // const dispatch = useDispatch();
  const [uploading, setUploading] = useState(false);
  const [uploadedData, setUploadedData] = useState<any>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      let data;
      let format;

      if (file.name.endsWith('.csv')) {
        data = await load(file, CSVLoader);
        format = 'csv';
      } else if (file.name.endsWith('.geojson') || file.name.endsWith('.json')) {
        // Load as JSON and parse as GeoJSON
        const text = await file.text();
        data = JSON.parse(text);
        format = 'geojson';
      } else {
        throw new Error('Unsupported file format');
      }

      // Temporarily store data locally instead of using Kepler.gl
      setUploadedData({
        name: file.name,
        data: data,
        format: format,
      });
      
      console.log('Data loaded:', { name: file.name, format, data });
      
      // TODO: Re-enable Kepler.gl after fixing version conflicts
      // dispatch(
      //   addDataToMap({
      //     datasets: {
      //       info: {
      //         label: file.name,
      //         id: `dataset-${Date.now()}`,
      //       },
      //       data,
      //     },
      //     options: {
      //       centerMap: true,
      //       readOnly: false,
      //     },
      //     config: undefined,
      //   })
      // );
    } catch (error) {
      console.error('Error loading file:', error);
      alert('Failed to load file. Please check the format.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
      <div className="flex items-center gap-2 mb-4">
        <Map className="w-5 h-5 text-primary-400" />
        <h3 className="font-semibold text-white">Kepler.gl Data Upload</h3>
      </div>

      <div className="space-y-3">
        <div className="text-sm text-gray-400 mb-2">
          Upload CSV or GeoJSON files to visualize on the map
        </div>

        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-primary-500 transition-colors">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            {uploading ? (
              <div className="text-primary-400">Uploading...</div>
            ) : (
              <>
                <Upload className="w-8 h-8 mb-2 text-gray-400" />
                <p className="mb-2 text-sm text-gray-400">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500">CSV, GeoJSON</p>
              </>
            )}
          </div>
          <input
            type="file"
            className="hidden"
            accept=".csv,.geojson,.json"
            onChange={handleFileUpload}
            disabled={uploading}
          />
        </label>

        <div className="text-xs text-gray-500">
          <FileText className="w-4 h-4 inline mr-1" />
          CSV files should have latitude/longitude columns
        </div>
        
        {uploadedData && (
          <div className="mt-4 p-3 bg-green-900 bg-opacity-30 rounded border border-green-700">
            <p className="text-sm text-green-300">
              ✅ Loaded: {uploadedData.name} ({uploadedData.format})
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Data visualization coming soon (Kepler.gl integration in progress)
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

