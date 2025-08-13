import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Camera, Upload, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PhotoUploadProps {
  onImageSelected: (file: File) => void;
  disabled?: boolean;
  questionsRemaining?: number;
}

export default function PhotoUpload({ onImageSelected, disabled = false, questionsRemaining = 0 }: PhotoUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      validateAndProcessFile(file);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) {
      validateAndProcessFile(file);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const validateAndProcessFile = (file: File) => {
    if (disabled) {
      toast({
        title: "Limit Reached",
        description: `You've used all your free questions today. Upgrade to premium for unlimited access.`,
        variant: "destructive",
      });
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid File Type",
        description: "Please select an image file (JPEG, PNG, etc.)",
        variant: "destructive",
      });
      return;
    }

    // Check file size (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB in bytes
    if (file.size > maxSize) {
      toast({
        title: "File Too Large",
        description: "Please select an image smaller than 10MB",
        variant: "destructive",
      });
      return;
    }

    onImageSelected(file);
  };

  const openCamera = () => {
    if (disabled) {
      toast({
        title: "Limit Reached",
        description: `You've used all your free questions today. Upgrade to premium for unlimited access.`,
        variant: "destructive",
      });
      return;
    }

    // For mobile browsers, this will trigger the camera
    if (fileInputRef.current) {
      fileInputRef.current.setAttribute('capture', 'environment');
      fileInputRef.current.click();
    }
  };

  const selectFile = () => {
    if (disabled) {
      toast({
        title: "Limit Reached",
        description: `You've used all your free questions today. Upgrade to premium for unlimited access.`,
        variant: "destructive",
      });
      return;
    }

    if (fileInputRef.current) {
      fileInputRef.current.removeAttribute('capture');
      fileInputRef.current.click();
    }
  };

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        data-testid="input-file-upload"
      />

      {disabled && questionsRemaining <= 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 text-orange-600" />
          <div>
            <p className="text-sm font-medium text-orange-800">Daily limit reached</p>
            <p className="text-xs text-orange-600">Upgrade to premium for unlimited questions</p>
          </div>
        </div>
      )}

      {/* Camera Button */}
      <Button 
        onClick={openCamera}
        disabled={disabled}
        className="w-full py-4 px-6 font-semibold flex items-center justify-center space-x-3 shadow-custom transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        data-testid="button-camera"
      >
        <Camera className="w-5 h-5" />
        <span>Take Photo</span>
      </Button>

      {/* Upload Zone */}
      <Card 
        className={`border-dashed-custom cursor-pointer transition-colors ${
          disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-neutral-50'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onClick={selectFile}
        data-testid="card-upload-zone"
      >
        <CardContent className="p-8 text-center">
          <div className="space-y-3">
            <div className="w-16 h-16 bg-blue-50 rounded-full mx-auto flex items-center justify-center">
              <Upload className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="font-medium text-neutral-700">Upload from gallery</p>
              <p className="text-sm text-neutral-500 mt-1">JPEG, PNG up to 10MB</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
