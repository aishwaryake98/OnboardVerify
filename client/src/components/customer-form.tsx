import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCustomerSchema, type InsertCustomer, type Customer } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useErrorToast } from "@/hooks/use-error-toast";

interface CustomerFormProps {
  onSubmit: (customer: Customer) => void;
  onFormDataChange?: (data: InsertCustomer) => void;
  onClearForm?: () => void;
  initialData?: InsertCustomer | null;
}

const countryCodes = [
  { value: "+1", label: "+1 (US/CA)" },
  { value: "+44", label: "+44 (UK)" },
  { value: "+91", label: "+91 (IN)" },
  { value: "+61", label: "+61 (AU)" },
  { value: "+33", label: "+33 (FR)" },
  { value: "+49", label: "+49 (DE)" },
  { value: "+81", label: "+81 (JP)" },
  { value: "+86", label: "+86 (CN)" },
];

export function CustomerForm({ onSubmit, onFormDataChange, onClearForm, initialData }: CustomerFormProps) {
  const { toast } = useToast();
  const { showError, showValidationError } = useErrorToast();
  
  const form = useForm<InsertCustomer>({
    resolver: zodResolver(insertCustomerSchema),
    defaultValues: initialData || {
      firstName: "",
      lastName: "",
      dateOfBirth: "",
      address: "",
      countryCode: "+1",
      mobile: "",
      email: "",
    },
  });

  // Watch form changes and notify parent
  const watchedValues = form.watch();
  React.useEffect(() => {
    if (onFormDataChange && Object.values(watchedValues).some(value => value !== "")) {
      onFormDataChange(watchedValues);
    }
  }, [watchedValues, onFormDataChange]);

  // Update form when initialData changes
  React.useEffect(() => {
    if (initialData) {
      form.reset(initialData);
    }
  }, [initialData, form]);

  const createCustomerMutation = useMutation({
    mutationFn: async (data: InsertCustomer) => {
      const response = await apiRequest("POST", "/api/customers", data);
      return response.json();
    },
    onSuccess: (customer) => {
      toast({
        title: "Customer information saved",
        description: "Proceeding to document upload...",
      });
      onSubmit(customer);
    },
    onError: (error: any) => {
      showError(error, {
        title: "Failed to Save Customer Information",
        description: "Please check your information and try again."
      });
    },
  });

  const handleSubmit = (data: InsertCustomer) => {
    createCustomerMutation.mutate(data);
  };

  const handleClearForm = () => {
    form.reset({
      firstName: "",
      lastName: "",
      dateOfBirth: "",
      address: "",
      countryCode: "+1",
      mobile: "",
      email: "",
    });
    onClearForm?.();
  };

  return (
    <Card className="bg-white rounded-xl shadow-sm border border-slate-200">
      <CardHeader className="p-6 border-b border-slate-200">
        <CardTitle className="text-lg font-semibold text-slate-900 flex items-center">
          <i className="fas fa-user-circle text-primary-600 mr-3"></i>
          Customer Information
        </CardTitle>
        <CardDescription className="text-sm text-slate-600">
          Please provide accurate information for verification
        </CardDescription>
      </CardHeader>
      
      <CardContent className="p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* Name Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-slate-700">
                      First Name *
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Enter first name"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                        data-testid="input-first-name"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-slate-700">
                      Last Name *
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Enter last name"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                        data-testid="input-last-name"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Date of Birth */}
            <FormField
              control={form.control}
              name="dateOfBirth"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-slate-700">
                    Date of Birth * (DD-MM-YYYY)
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="text"
                      placeholder="DD-MM-YYYY (e.g., 22-03-1998)"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                      data-testid="input-date-of-birth"
                      onChange={(e) => {
                        // Format the date input to DD-MM-YYYY
                        let value = e.target.value.replace(/\D/g, '');
                        if (value.length >= 2) {
                          value = value.slice(0, 2) + '-' + value.slice(2);
                        }
                        if (value.length >= 5) {
                          value = value.slice(0, 5) + '-' + value.slice(5, 9);
                        }
                        field.onChange(value);
                      }}
                      maxLength={10}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Address */}
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-slate-700">
                    Full Address *
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={3}
                      placeholder="Enter complete address including street, city, state, ZIP code"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors resize-none"
                      data-testid="input-address"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Mobile Number with Country Code */}
            <FormItem>
              <FormLabel className="text-sm font-medium text-slate-700">
                Mobile Number *
              </FormLabel>
              <div className="flex">
                <FormField
                  control={form.control}
                  name="countryCode"
                  render={({ field }) => (
                    <FormControl>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger className="w-24 px-3 py-2 border border-slate-300 rounded-l-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-slate-50">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent data-testid="select-country-code">
                          {countryCodes.map((country) => (
                            <SelectItem key={country.value} value={country.value}>
                              {country.value}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                  )}
                />
                <FormField
                  control={form.control}
                  name="mobile"
                  render={({ field }) => (
                    <FormControl>
                      <Input
                        {...field}
                        type="tel"
                        placeholder="Enter phone number"
                        className="flex-1 px-3 py-2 border border-l-0 border-slate-300 rounded-r-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                        data-testid="input-mobile"
                      />
                    </FormControl>
                  )}
                />
              </div>
              <FormMessage />
            </FormItem>

            {/* Email */}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-slate-700">
                    Email Address *
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="email"
                      placeholder="Enter email address"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                      data-testid="input-email"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Form Actions */}
            <div className="flex justify-between pt-4 border-t border-slate-200">
              <Button
                type="button"
                variant="ghost"
                onClick={handleClearForm}
                className="px-4 py-2 text-slate-600 hover:text-slate-800 transition-colors"
                data-testid="button-clear-form"
              >
                Clear Form
              </Button>
              <Button
                type="submit"
                disabled={createCustomerMutation.isPending}
                className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors flex items-center"
                data-testid="button-continue"
              >
                {createCustomerMutation.isPending ? (
                  "Saving..."
                ) : (
                  <>
                    Continue to Upload
                    <i className="fas fa-arrow-right ml-2"></i>
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
