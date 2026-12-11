import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import MainHeaderView from '../../mainHeader/MainHeaderView';
import { mainHeaderMock } from '@/components/layout/testing/__mocks__/mainHeaderMock';
import { basicUserMock } from '@/components/layout/testing/__mocks__/userMock';

const meta = {
  title: 'Layout/MainHeader',
  component: MainHeaderView,
  parameters: {
    layout: 'fullscreen'
  },
  tags: ['autodocs'],
  args: {
    navData: mainHeaderMock,
    user: null
  }
} satisfies Meta<typeof MainHeaderView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LoggedIn: Story = {
  args: {
    user: basicUserMock
  }
};

export const NoLogo: Story = {
  args: {
    navData: {
      ...mainHeaderMock,
      companyLogo: null
    }
  }
};

export const NoLinks: Story = {
  args: {
    navData: {
      ...mainHeaderMock,
      navTabs: []
    }
  }
};
