import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import AuthForm from '../../AuthForm';

const meta = {
  title: 'Components/AuthForm',
  component: AuthForm,
  parameters: {
    layout: 'centered'
  },
  tags: ['autodocs'],
  args: {
    mode: 'login'
  }
} satisfies Meta<typeof AuthForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Signup: Story = {
  args: {
    mode: 'signup'
  }
};

export const SendPasswordResetEmail: Story = {
  args: {
    mode: 'sendPwResetEmail'
  }
};

export const PasswordReset: Story = {
  args: {
    mode: 'resetPw'
  }
};
