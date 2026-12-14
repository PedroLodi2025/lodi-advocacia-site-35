import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Loader2, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  mediaConfig,
  preserveExternalImageUrl,
  uploadArticleImage,
} from '@/lib/mediaUpload';

interface ArticleImageUploadProps {
  value?: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

const ArticleImageUpload = ({ value = '', onChange, disabled = false }: ArticleImageUploadProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);

  useEffect(() => () => {
    if (localPreview) URL.revokeObjectURL(localPreview);
  }, [localPreview]);

  const selectFile = async (file: File | undefined) => {
    if (!file || disabled || isUploading) return;
    setError(null);
    if (!mediaConfig.enabled) {
      setError('O envio local está desativado. Configure o Worker de mídia antes de habilitar esta função.');
      return;
    }

    setIsUploading(true);
    try {
      const uploaded = await uploadArticleImage(file);
      if (localPreview) URL.revokeObjectURL(localPreview);
      setLocalPreview(URL.createObjectURL(uploaded.previewBlob));
      onChange(uploaded.url);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Não foi possível processar a imagem.');
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const preview = localPreview || value;

  return (
    <div className="space-y-3 rounded-md border border-border bg-card/50 p-4">
      <div className="space-y-1">
        <Label htmlFor="article-image-url">Imagem do artigo</Label>
        <p className="text-xs text-muted-foreground">
          Envie JPEG, PNG ou WebP (até 10 MiB). A imagem é convertida para WebP, preserva a proporção e é limitada a 1600 px e 1 MiB.
        </p>
      </div>

      <button
        type="button"
        className={`flex min-h-28 w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed px-4 py-6 text-center transition-colors ${
          isDragging ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/60 hover:bg-secondary/30'
        } ${disabled || isUploading || !mediaConfig.enabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled && !isUploading && mediaConfig.enabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          void selectFile(event.dataTransfer.files[0]);
        }}
        disabled={disabled || isUploading || !mediaConfig.enabled}
      >
        {isUploading ? <Loader2 className="h-5 w-5 animate-spin text-primary" /> : <Upload className="h-5 w-5 text-primary" />}
        <span className="text-sm font-medium">
          {isUploading ? 'Processando e enviando…' : mediaConfig.enabled ? 'Selecione ou arraste uma imagem' : 'Upload local desativado neste ambiente'}
        </span>
        <span className="text-xs text-muted-foreground">Nenhuma requisição é feita antes da seleção e autorização do envio.</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        className="sr-only"
        accept="image/jpeg,image/png,image/webp"
        onChange={(event) => void selectFile(event.target.files?.[0])}
        disabled={disabled || isUploading || !mediaConfig.enabled}
      />

      {preview ? (
        <div className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-md border border-border bg-muted">
          <img src={preview} alt="Pré-visualização da imagem do artigo" className="h-full w-full object-contain" />
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="absolute right-2 top-2 bg-background/90"
            aria-label="Remover imagem"
            onClick={() => {
              if (localPreview) URL.revokeObjectURL(localPreview);
              setLocalPreview(null);
              onChange('');
            }}
            disabled={disabled || isUploading}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-md bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
          <ImagePlus className="h-4 w-4" /> Nenhuma imagem selecionada.
        </div>
      )}

      <div className="space-y-1">
        <Label htmlFor="article-image-url">URL externa (opcional)</Label>
        <Input
          id="article-image-url"
          type="url"
          value={value}
          onChange={(event) => {
            setError(null);
            if (localPreview) {
              URL.revokeObjectURL(localPreview);
              setLocalPreview(null);
            }
            onChange(preserveExternalImageUrl(event.target.value));
          }}
          placeholder="https://exemplo.com/imagem.jpg"
          disabled={disabled || isUploading}
        />
        <p className="text-xs text-muted-foreground">Uma URL externa pode ser mantida; o upload local não é obrigatório.</p>
      </div>

      {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
};

export default ArticleImageUpload;
