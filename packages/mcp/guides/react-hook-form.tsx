import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Checkbox,
  DatePicker,
  Field,
  Input,
  MultiSelect,
  NumberField,
  PasswordInput,
  Radio,
  RadioGroup,
  Select,
  Slider,
  Stack,
  Text,
  Textarea,
} from '@pablo-v/react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

const schema = z.object({
  name: z.string().trim().min(1, 'Enter a project name.'),
  password: z.string().min(12, 'Use at least 12 characters.'),
  description: z.string().max(280, 'Keep it under 280 characters.'),
  region: z.string().min(1, 'Choose a region.'),
  plan: z.enum(['hobby', 'pro', 'team'], { error: 'Choose a plan.' }),
  seats: z
    .number()
    .nullable()
    .pipe(z.number({ error: 'Enter a number of seats.' }).int().min(1).max(50)),
  launch: z
    .date()
    .nullable()
    .pipe(z.date({ error: 'Pick a launch date.' })),
  tags: z.array(z.string()).max(5, 'Pick up to 5 tags.'),
  budget: z.number(),
  public: z.boolean(),
  terms: z.boolean().pipe(z.literal(true, { error: 'Accept the terms to continue.' })),
});

type FormInput = z.input<typeof schema>;
type FormOutput = z.output<typeof schema>;

const defaultValues: FormInput = {
  name: '',
  password: '',
  description: '',
  region: '',
  plan: 'hobby',
  seats: 1,
  launch: null,
  tags: [],
  budget: 50,
  public: false,
  terms: false,
};

export function NewProjectForm({ create }: { create: (values: FormOutput) => Promise<void> }) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, FormOutput>({ resolver: zodResolver(schema), defaultValues });

  return (
    <form onSubmit={handleSubmit(create)} noValidate>
      <Stack gap={4}>
        <Field label="Project name" required error={errors.name?.message}>
          <Input {...register('name')} />
        </Field>

        <Field label="Deploy password" required error={errors.password?.message}>
          <PasswordInput {...register('password')} autoComplete="new-password" />
        </Field>

        <Field label="Description" error={errors.description?.message}>
          <Textarea {...register('description')} rows={3} autoResize />
        </Field>

        <Field label="Region" required error={errors.region?.message}>
          <Select {...register('region')} placeholder="Choose a region">
            <option value="eu-west">Europe (Ireland)</option>
            <option value="us-east">US East (Virginia)</option>
          </Select>
        </Field>

        <Controller
          control={control}
          name="plan"
          render={({ field, fieldState }) => (
            <RadioGroup
              label="Plan"
              name={field.name}
              value={field.value}
              onValueChange={field.onChange}
              error={fieldState.error?.message}
            >
              <Radio value="hobby" label="Hobby" />
              <Radio value="pro" label="Pro" />
              <Radio value="team" label="Team" />
            </RadioGroup>
          )}
        />

        <Controller
          control={control}
          name="seats"
          render={({ field, fieldState }) => (
            <Field label="Seats" required error={fieldState.error?.message}>
              <NumberField
                ref={field.ref}
                name={field.name}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                min={1}
                max={50}
              />
            </Field>
          )}
        />

        <Controller
          control={control}
          name="launch"
          render={({ field, fieldState }) => (
            <Field label="Launch date" required error={fieldState.error?.message}>
              <DatePicker name={field.name} value={field.value} onChange={field.onChange} />
            </Field>
          )}
        />

        <Controller
          control={control}
          name="tags"
          render={({ field, fieldState }) => (
            <Field label="Tags" description="Up to 5." error={fieldState.error?.message}>
              <MultiSelect
                ref={field.ref}
                name={field.name}
                options={['api', 'web', 'worker', 'cron', 'edge', 'internal']}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            </Field>
          )}
        />

        <Controller
          control={control}
          name="budget"
          render={({ field }) => (
            <Field label="Monthly budget">
              <Slider
                ref={field.ref}
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                min={0}
                max={500}
                step={10}
                showValue
                format={(value) => `$${value}`}
              />
            </Field>
          )}
        />

        <Checkbox {...register('public')} label="Public project" />

        <Stack gap={1}>
          <Checkbox
            {...register('terms')}
            label="I accept the terms of service"
            aria-invalid={errors.terms ? true : undefined}
            aria-describedby={errors.terms ? 'terms-error' : undefined}
          />
          {errors.terms && (
            <Text id="terms-error" size="sm" tone="danger">
              {errors.terms.message}
            </Text>
          )}
        </Stack>

        <Button type="submit" loading={isSubmitting}>
          Create project
        </Button>
      </Stack>
    </form>
  );
}
