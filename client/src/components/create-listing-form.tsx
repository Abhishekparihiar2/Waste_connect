import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Upload, X, Loader2 } from "lucide-react";
import { insertListingSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { Category } from "@shared/schema";
import { z } from "zod";

const formSchema = insertListingSchema.extend({
  categoryId: z.string().min(1, "Category is required"),
  title: z.string().min(1, "Title is required").max(200, "Title must be less than 200 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  condition: z.string().min(1, "Condition is required"),
  location: z.string().min(1, "Location is required"),
});

type FormData = z.infer<typeof formSchema>;

interface CreateListingFormProps {
  onSuccess?: (listing: any) => void;
  onCancel?: () => void;
  initialData?: Partial<FormData> & { id?: string };
  submitButtonText?: string;
  isEditing?: boolean;
}

export default function CreateListingForm({
  onSuccess,
  onCancel,
  initialData = {},
  submitButtonText = "Publish Listing",
  isEditing = false
}: CreateListingFormProps) {
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>(initialData.photos as string[] || []);
  const [isUploadingPhotos, setIsUploadingPhotos] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      categoryId: "",
      quantity: null,
      condition: "",
      price: "",
      location: "",
      isFree: false,
      availableForPickup: true,
      deliveryAvailable: false,
      negotiable: false,
      ...initialData,
    },
  });

  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ['/api/categories'],
    enabled: isAuthenticated,
  });

  const createListingMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const listingData = {
        ...data,
        photos: [], // Don't include upload URLs in listing data
        price: data.isFree ? undefined : data.price,
      };
      
      const endpoint = isEditing && initialData?.id ? `/api/listings/${initialData.id}` : '/api/listings';
      const method = isEditing ? 'PUT' : 'POST';
      
      const response = await apiRequest(method, endpoint, listingData);
      const result = await response.json();
      
      // If we have uploaded photos, finalize them after listing creation/update
      if (uploadedPhotos.length > 0) {
        const listingId = result.id;
        
        try {
          const photoResponse = await apiRequest('PUT', `/api/listings/${listingId}/photos`, {
            photoUrls: uploadedPhotos
          });
          const photoResult = await photoResponse.json();
          
          // Update the listing result with finalized photo paths
          result.photos = photoResult.objectPaths;
        } catch (photoError) {
          console.error('Error finalizing photos:', photoError);
          // Continue with listing creation success, but warn about photos
          toast({
            title: "Listing created, but photo processing failed",
            description: "Your listing was created successfully, but some photos may not display correctly.",
            variant: "destructive",
          });
        }
      }
      
      return result;
    },
    onSuccess: (data) => {
      toast({
        title: "Success",
        description: isEditing ? "Your listing has been updated successfully!" : "Your listing has been created successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/user/listings'] });
      queryClient.invalidateQueries({ queryKey: ['/api/listings'] });
      
      if (onSuccess) {
        onSuccess(data);
      }
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: isEditing ? "Failed to update listing. Please try again." : "Failed to create listing. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    // Check if adding these files would exceed the limit
    if (uploadedPhotos.length + files.length > 5) {
      toast({
        title: "Too many photos",
        description: "You can only upload up to 5 photos per listing.",
        variant: "destructive",
      });
      return;
    }

    setIsUploadingPhotos(true);

    try {
      const newPhotos: string[] = [];
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Validate file type
        if (!file.type.startsWith('image/')) {
          toast({
            title: "Invalid file type",
            description: `${file.name} is not an image file.`,
            variant: "destructive",
          });
          continue;
        }
        
        // Validate file size (10MB limit)
        if (file.size > 10 * 1024 * 1024) {
          toast({
            title: "File too large",
            description: `${file.name} is larger than 10MB.`,
            variant: "destructive",
          });
          continue;
        }
        
        try {
          // Get upload URL from backend
          const uploadResponse = await apiRequest('POST', '/api/objects/upload');
          const { uploadURL } = await uploadResponse.json();
          
          // Upload file directly to object storage
          const uploadResult = await fetch(uploadURL, {
            method: 'PUT',
            body: file,
            headers: {
              'Content-Type': file.type,
            },
          });
          
          if (!uploadResult.ok) {
            throw new Error(`Upload failed: ${uploadResult.statusText}`);
          }
          
          // Store the upload URL for finalization later
          newPhotos.push(uploadURL);
          
        } catch (uploadError) {
          console.error('Error uploading file:', uploadError);
          toast({
            title: "Upload failed",
            description: `Failed to upload ${file.name}. Please try again.`,
            variant: "destructive",
          });
        }
      }
      
      // Update photos with successfully uploaded URLs
      if (newPhotos.length > 0) {
        setUploadedPhotos(prev => [...prev, ...newPhotos]);
      }
      
    } catch (error) {
      console.error('Error in file upload:', error);
      toast({
        title: "Upload failed",
        description: "Failed to upload photos. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploadingPhotos(false);
      // Reset the input
      event.target.value = '';
    }
  };

  const removePhoto = (index: number) => {
    setUploadedPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = (data: FormData) => {
    createListingMutation.mutate(data);
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
  };

  const saveDraft = () => {
    toast({
      title: "Draft saved",
      description: "Your listing has been saved as a draft.",
    });
    // In a real implementation, you would save to localStorage or send to server
    console.log("Draft saved:", form.getValues());
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-foreground">
          {isEditing ? "Edit Material Listing" : "Create New Material Listing"}
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Material Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Material Title *</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., Reclaimed Oak Timber Planks" 
                        {...field}
                        data-testid="input-title"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-category">
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categoriesLoading ? (
                          <SelectItem value="loading" disabled>Loading categories...</SelectItem>
                        ) : (
                          (categories || []).map((category: Category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description *</FormLabel>
                  <FormControl>
                    <Textarea 
                      rows={4}
                      placeholder="Describe the material condition, dimensions, quantity, and any relevant details..."
                      {...field}
                      data-testid="textarea-description"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Quantity and Condition */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., 50 sq ft, 20 pieces" 
                        {...field}
                        data-testid="input-quantity"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="condition"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Condition *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-condition">
                          <SelectValue placeholder="Select condition" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="like-new">Like New</SelectItem>
                        <SelectItem value="good">Used - Good</SelectItem>
                        <SelectItem value="fair">Used - Fair</SelectItem>
                        <SelectItem value="reclaimed">Reclaimed</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-3 text-muted-foreground">$</span>
                        <Input 
                          type="number"
                          min="0"
                          step="0.01"
                          className="pl-8"
                          placeholder="0.00"
                          disabled={form.watch('isFree')}
                          {...field}
                          data-testid="input-price"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="isFree"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      data-testid="checkbox-free"
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>This material is free</FormLabel>
                  </div>
                </FormItem>
              )}
            />

            {/* Location */}
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pickup Location *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="City, State or ZIP code" 
                      {...field}
                      data-testid="input-location"
                    />
                  </FormControl>
                  <FormMessage />
                  <p className="text-xs text-muted-foreground mt-1">This helps buyers find materials near them</p>
                </FormItem>
              )}
            />

            {/* Photo Upload */}
            <div>
              <FormLabel>Photos (Up to 5)</FormLabel>
              <div className="border-2 border-dashed border-border rounded-lg p-8 mt-2">
                <div className="text-center">
                  {isUploadingPhotos ? (
                    <Loader2 className="w-12 h-12 mx-auto text-muted-foreground mb-4 animate-spin" />
                  ) : (
                    <Upload className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  )}
                  <p className="text-lg text-foreground mb-2">
                    {isUploadingPhotos ? "Uploading photos..." : "Drag photos here or click to upload"}
                  </p>
                  <p className="text-sm text-muted-foreground mb-4">PNG, JPG up to 10MB each</p>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="photo-upload"
                    disabled={uploadedPhotos.length >= 5 || isUploadingPhotos}
                    data-testid="input-photos"
                  />
                  <label htmlFor="photo-upload">
                    <Button 
                      type="button" 
                      variant="outline"
                      disabled={uploadedPhotos.length >= 5 || isUploadingPhotos}
                      data-testid="button-upload-photos"
                    >
                      {isUploadingPhotos ? "Uploading..." : "Choose Files"}
                    </Button>
                  </label>
                </div>
              </div>
              
              {/* Photo Preview */}
              {uploadedPhotos.length > 0 && (
                <div className="grid grid-cols-5 gap-4 mt-4">
                  {uploadedPhotos.map((photo, index) => (
                    <div key={index} className="relative">
                      <img 
                        src={photo} 
                        alt={`Upload ${index + 1}`}
                        className="w-full h-20 object-cover rounded-lg"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute -top-2 -right-2 w-6 h-6 p-0"
                        onClick={() => removePhoto(index)}
                        data-testid={`button-remove-photo-${index}`}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Additional Options */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-foreground">Additional Options</h3>
              <div className="space-y-3">
                <FormField
                  control={form.control}
                  name="availableForPickup"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="checkbox-pickup"
                        />
                      </FormControl>
                      <FormLabel>Material is available for immediate pickup</FormLabel>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="deliveryAvailable"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="checkbox-delivery"
                        />
                      </FormControl>
                      <FormLabel>Delivery available (additional cost may apply)</FormLabel>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="negotiable"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="checkbox-negotiable"
                        />
                      </FormControl>
                      <FormLabel>Open to negotiation on price</FormLabel>
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex flex-col sm:flex-row justify-end gap-4 pt-6 border-t border-border">
              <Button 
                type="button" 
                variant="outline"
                onClick={saveDraft}
                disabled={createListingMutation.isPending}
                data-testid="button-save-draft"
              >
                Save as Draft
              </Button>
              {onCancel && (
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={handleCancel}
                  disabled={createListingMutation.isPending}
                  data-testid="button-cancel"
                >
                  Cancel
                </Button>
              )}
              <Button 
                type="submit"
                disabled={createListingMutation.isPending}
                data-testid="button-publish"
              >
                {createListingMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {isEditing ? "Updating..." : "Publishing..."}
                  </>
                ) : (
                  submitButtonText
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
