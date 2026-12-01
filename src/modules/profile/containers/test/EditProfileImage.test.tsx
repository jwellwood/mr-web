import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { removeUserImage, uploadUserImage } from '../../../../services/images';
import { EDIT_PROFILE_IMAGE, FETCH_USER } from '../../graphql';
import EditProfileImage from '../EditProfileImage';
import { profileQuery, profileUser, renderProfileComponent } from './profileTestUtils';

vi.unmock('@apollo/client/react');

vi.mock('../../../../services/images', async importOriginal => {
  const actual = await importOriginal<typeof import('../../../../services/images')>();
  return { ...actual, uploadUserImage: vi.fn(), removeUserImage: vi.fn() };
});

function imageMutation(public_id: string, url: string) {
  return {
    request: { query: EDIT_PROFILE_IMAGE, variables: { public_id, url } },
    result: { data: { EDIT_PROFILE_IMAGE: { _id: profileUser._id, image: { public_id, url } } } },
  };
}

async function openImage(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: /edit image/i }));
  await screen.findByRole('button', { name: /choose file/i });
}

async function submitFile(user: ReturnType<typeof userEvent.setup>, file: File) {
  const input = document.querySelector('input[name="imageFile"]');
  if (!(input instanceof HTMLInputElement)) throw new Error('Image file input not found');
  await user.upload(input, file);
  await user.click(screen.getByRole('button', { name: /submit/i }));
}

async function confirmRemoval(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: /remove image/i }));
  await user.click(screen.getByRole('button', { name: /^confirm$/i }));
}

beforeEach(() => {
  vi.mocked(uploadUserImage).mockReset();
  vi.mocked(removeUserImage).mockReset();
  vi.stubGlobal(
    'URL',
    class extends URL {
      static createObjectURL = vi.fn(() => 'blob:profile');
    }
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('EditProfileImage modal', () => {
  it('shows a profile query error in the modal', async () => {
    const user = userEvent.setup();
    renderProfileComponent(<EditProfileImage />, {
      mocks: [{ request: { query: FETCH_USER }, error: new Error('Profile unavailable') }],
    });

    await user.click(screen.getByRole('button', { name: /edit image/i }));
    expect(await screen.findByText(/profile unavailable/i)).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('uploads the selected image, refetches and closes without navigating', async () => {
    const user = userEvent.setup();
    const file = new File(['image'], 'profile.png', { type: 'image/png' });
    const image = { public_id: 'image-new', url: 'https://example.com/new.png' };
    vi.mocked(uploadUserImage).mockResolvedValue(image);
    const refetch = vi.fn(() => ({ data: { user: { ...profileUser, image } } }));
    const store = renderProfileComponent(<EditProfileImage />, {
      mocks: [
        profileQuery,
        imageMutation(image.public_id, image.url),
        { ...profileQuery, result: refetch },
      ],
    });

    await openImage(user);
    await submitFile(user, file);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(vi.mocked(uploadUserImage).mock.calls[0][0].get('file')).toBe(file);
    expect(refetch).toHaveBeenCalledOnce();
    expect(store.getState().alertsReducer.type).toBe('success');
    expect(screen.getByTestId('location')).toHaveTextContent('/profile');
  });

  it('keeps the modal open when upload fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(uploadUserImage).mockRejectedValue(new Error('Upload failed'));
    const user = userEvent.setup();
    const store = renderProfileComponent(<EditProfileImage />, { mocks: [profileQuery] });

    await openImage(user);
    await submitFile(user, new File(['image'], 'profile.png', { type: 'image/png' }));

    await waitFor(() => expect(store.getState().alertsReducer.text).toBe('Upload failed'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('keeps the modal open when saving an uploaded image fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const image = { public_id: 'image-new', url: 'https://example.com/new.png' };
    vi.mocked(uploadUserImage).mockResolvedValue(image);
    const user = userEvent.setup();
    const store = renderProfileComponent(<EditProfileImage />, {
      mocks: [
        profileQuery,
        {
          request: { query: EDIT_PROFILE_IMAGE, variables: image },
          error: new Error('Save failed'),
        },
      ],
    });

    await openImage(user);
    await submitFile(user, new File(['image'], 'profile.png', { type: 'image/png' }));

    await waitFor(() => expect(store.getState().alertsReducer.text).toBe('Save failed'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('removes the image, refetches and closes after success', async () => {
    const user = userEvent.setup();
    vi.mocked(removeUserImage).mockResolvedValue(undefined);
    const refetch = vi.fn(() => ({
      data: { user: { ...profileUser, image: { public_id: '0', url: 'default' } } },
    }));
    const store = renderProfileComponent(<EditProfileImage />, {
      mocks: [profileQuery, imageMutation('0', 'default'), { ...profileQuery, result: refetch }],
    });

    await openImage(user);
    await confirmRemoval(user);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(removeUserImage).toHaveBeenCalledWith('image-1');
    expect(refetch).toHaveBeenCalledOnce();
    expect(store.getState().alertsReducer.type).toBe('success');
  });

  it('keeps the modal open when image removal fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(removeUserImage).mockRejectedValue(new Error('Removal failed'));
    const user = userEvent.setup();
    const store = renderProfileComponent(<EditProfileImage />, { mocks: [profileQuery] });

    await openImage(user);
    await confirmRemoval(user);

    await waitFor(() => expect(store.getState().alertsReducer.text).toBe('Removal failed'));
    expect(document.querySelector('input[name="imageFile"]')).toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent('/profile');
  });
});
