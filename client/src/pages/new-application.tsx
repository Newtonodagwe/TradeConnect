import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { useLocation } from "wouter";
import { ArrowLeft, ArrowRight, CheckCircle, FileText } from "lucide-react";
import type { BusinessProfile } from "@shared/schema";

const applicationSchema = z.object({
  permitType: z.string().min(1, "Please select a permit type"),
  targetCountry: z.string().min(1, "Please select target country"),
  productDescription: z.string().optional(),
  estimatedValue: z.string().optional(),
  currency: z.enum(["SLL", "NGN"]).optional(),
  purpose: z.string().optional(),
  additionalNotes: z.string().optional(),
});

type ApplicationFormValues = z.infer<typeof applicationSchema>;

const STEPS = [
  { id: 1, title: "Basic Information", description: "Permit type and target country" },
  { id: 2, title: "Details", description: "Product and value information" },
  { id: 3, title: "Additional Information", description: "Purpose and notes" },
  { id: 4, title: "Review & Submit", description: "Review your application" },
];

export default function NewApplication() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);

  // Check authentication
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  // Fetch business profile
  const { data: profile, isLoading: profileLoading } = useQuery<BusinessProfile>({
    queryKey: ["/api/business-profile"],
    enabled: isAuthenticated,
  });

  const form = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      permitType: "",
      targetCountry: "",
      productDescription: "",
      estimatedValue: "",
      currency: undefined,
      purpose: "",
      additionalNotes: "",
    },
  });

  const createApplicationMutation = useMutation({
    mutationFn: async (data: ApplicationFormValues) => {
      const payload = {
        ...data,
        estimatedValue: data.estimatedValue ? Math.round(parseFloat(data.estimatedValue) * 100) : undefined,
        businessProfileId: profile?.id,
        status: "pending",
      };
      return await apiRequest("POST", "/api/applications", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications"] });
      toast({
        title: "Application Submitted",
        description: "Your permit application has been successfully submitted.",
      });
      setLocation("/applications");
    },
    onError: (error: Error) => {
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
        description: "Failed to submit application. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ApplicationFormValues) => {
    createApplicationMutation.mutate(data);
  };

  const nextStep = async () => {
    let fieldsToValidate: (keyof ApplicationFormValues)[] = [];
    
    if (currentStep === 1) {
      fieldsToValidate = ["permitType", "targetCountry"];
    } else if (currentStep === 2) {
      fieldsToValidate = ["productDescription"];
    } else if (currentStep === 3) {
      fieldsToValidate = ["purpose"];
    }

    const result = await form.trigger(fieldsToValidate);
    if (result) {
      setCurrentStep(Math.min(currentStep + 1, STEPS.length));
    }
  };

  const prevStep = () => {
    setCurrentStep(Math.max(currentStep - 1, 1));
  };

  const progress = ((currentStep - 1) / (STEPS.length - 1)) * 100;

  const targetCountryOptions = profile?.country === "Sierra Leone" 
    ? ["Nigeria"] 
    : profile?.country === "Nigeria" 
    ? ["Sierra Leone"] 
    : ["Sierra Leone", "Nigeria"];

  if (authLoading || profileLoading || !profile) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <NavigationHeader />
      
      <main className="container px-4 md:px-6 lg:px-8 py-8">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <Button
              variant="ghost"
              onClick={() => setLocation("/applications")}
              className="mb-4"
              data-testid="button-back"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Applications
            </Button>
            <div className="flex items-center gap-3 mb-4">
              <FileText className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight">New Application</h1>
                <p className="text-muted-foreground">
                  Submit a new trade permit application
                </p>
              </div>
            </div>
          </div>

          {/* Progress */}
          <Card className="mb-8">
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">Step {currentStep} of {STEPS.length}</span>
                  <span className="text-muted-foreground">{Math.round(progress)}% Complete</span>
                </div>
                <Progress value={progress} data-testid="progress-application" />
                <div className="grid grid-cols-4 gap-2">
                  {STEPS.map((step) => (
                    <div key={step.id} className={`text-center ${currentStep >= step.id ? 'text-foreground' : 'text-muted-foreground'}`}>
                      <p className="text-xs font-medium">{step.title}</p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Form */}
          <Card>
            <CardHeader>
              <CardTitle>{STEPS[currentStep - 1].title}</CardTitle>
              <CardDescription>{STEPS[currentStep - 1].description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Step 1: Basic Information */}
                  {currentStep === 1 && (
                    <>
                      <FormField
                        control={form.control}
                        name="permitType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Permit Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-permit-type">
                                  <SelectValue placeholder="Select permit type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Import Permit">Import Permit</SelectItem>
                                <SelectItem value="Export Permit">Export Permit</SelectItem>
                                <SelectItem value="Business Registration">Business Registration</SelectItem>
                                <SelectItem value="Customs Declaration">Customs Declaration</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormDescription>
                              Select the type of permit you're applying for
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="targetCountry"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Target Country</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-target-country">
                                  <SelectValue placeholder="Select target country" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {targetCountryOptions.map((country) => (
                                  <SelectItem key={country} value={country}>
                                    {country}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormDescription>
                              Country you're trading with
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </>
                  )}

                  {/* Step 2: Details */}
                  {currentStep === 2 && (
                    <>
                      <FormField
                        control={form.control}
                        name="productDescription"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Product Description</FormLabel>
                            <FormControl>
                              <Textarea {...field} rows={4} data-testid="input-product-description" />
                            </FormControl>
                            <FormDescription>
                              Describe the products or services involved
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="estimatedValue"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Estimated Value</FormLabel>
                              <FormControl>
                                <Input {...field} type="number" step="0.01" data-testid="input-estimated-value" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="currency"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Currency</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-currency">
                                    <SelectValue placeholder="Select currency" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="SLL">SLL (Leone)</SelectItem>
                                  <SelectItem value="NGN">NGN (Naira)</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </>
                  )}

                  {/* Step 3: Additional Information */}
                  {currentStep === 3 && (
                    <>
                      <FormField
                        control={form.control}
                        name="purpose"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Purpose</FormLabel>
                            <FormControl>
                              <Textarea {...field} rows={4} data-testid="input-purpose" />
                            </FormControl>
                            <FormDescription>
                              Explain the purpose of this trade activity
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="additionalNotes"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Additional Notes</FormLabel>
                            <FormControl>
                              <Textarea {...field} rows={4} data-testid="input-additional-notes" />
                            </FormControl>
                            <FormDescription>
                              Any other information that might be relevant
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </>
                  )}

                  {/* Step 4: Review */}
                  {currentStep === 4 && (
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <h3 className="font-medium">Review Your Application</h3>
                        
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Permit Type</p>
                            <p className="font-medium">{form.getValues("permitType")}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Target Country</p>
                            <p className="font-medium">{form.getValues("targetCountry")}</p>
                          </div>
                        </div>

                        {form.getValues("productDescription") && (
                          <div>
                            <p className="text-sm text-muted-foreground">Product Description</p>
                            <p className="text-sm">{form.getValues("productDescription")}</p>
                          </div>
                        )}

                        {form.getValues("estimatedValue") && (
                          <div className="grid md:grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-muted-foreground">Estimated Value</p>
                              <p className="font-medium">{form.getValues("currency")} {form.getValues("estimatedValue")}</p>
                            </div>
                          </div>
                        )}

                        {form.getValues("purpose") && (
                          <div>
                            <p className="text-sm text-muted-foreground">Purpose</p>
                            <p className="text-sm">{form.getValues("purpose")}</p>
                          </div>
                        )}

                        {form.getValues("additionalNotes") && (
                          <div>
                            <p className="text-sm text-muted-foreground">Additional Notes</p>
                            <p className="text-sm">{form.getValues("additionalNotes")}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Navigation Buttons */}
                  <div className="flex justify-between pt-6">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={prevStep}
                      disabled={currentStep === 1}
                      data-testid="button-previous"
                    >
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Previous
                    </Button>

                    {currentStep < STEPS.length ? (
                      <Button
                        type="button"
                        onClick={nextStep}
                        data-testid="button-next"
                      >
                        Next
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        type="submit"
                        disabled={createApplicationMutation.isPending}
                        data-testid="button-submit-application"
                      >
                        {createApplicationMutation.isPending ? (
                          "Submitting..."
                        ) : (
                          <>
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Submit Application
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
