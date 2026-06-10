import * as React from 'react'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Box from '@mui/material/Box'
import { useSnackbar } from 'notistack'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import LoadingButton from '@mui/lab/LoadingButton';
import SaveIcon from '@mui/icons-material/Save';
import { apiSend } from '@/lib/api-client'
import { GENERIC_ERROR, RECORD_SAVED } from '@/lib/messages'

interface Props {
  open: boolean
  setOpen: (boolean) => void
  menu: {
    OldejHome: string
    notes: string
    _id: string
  }
}

export default function AddMedicine({ open, setOpen, menu }: Props) {
  const [loading, setLoading] = React.useState(false);
  const theme = useTheme()
  const { enqueueSnackbar } = useSnackbar()
  const [formValues, setFormValues] = React.useState({
    OldejHome: '',
    notes: '',
    _id: '',
  })

  React.useEffect(() => {
    setFormValues({
      OldejHome: menu.OldejHome || '',
      notes: menu.notes || '',
      _id: menu._id || '',
    })
  }, [menu])
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    try {
      await apiSend('/api/oldejHome', formValues._id === '' ? 'POST' : 'PUT', formValues)
      enqueueSnackbar(RECORD_SAVED, { variant: 'success' })
      setFormValues({ OldejHome: '', notes: '', _id: '' })
      setOpen(false)
    } catch (error) {
      if (error?.data?.code === 11000) {
        enqueueSnackbar('Record already exists', { variant: 'warning' })
      } else {
        console.error('Error saving record:', error)
        enqueueSnackbar(GENERIC_ERROR, { variant: 'error' })
      }
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    const newValue = type === 'checkbox' ? checked : value

    setFormValues((prevValues) => ({
      ...prevValues,
      [name]: newValue,
    }))
  }

  return (
    <React.Fragment>
      <Dialog open={open} fullWidth fullScreen={useMediaQuery(theme.breakpoints.down('md'))}>
        <DialogTitle>{menu._id === '' ? 'New' : 'Update'} Olde Home</DialogTitle>
        <Box component="form" onSubmit={handleSubmit} autoComplete="off">
          <DialogContent>
            <TextField
              margin="dense"
              id="medicineName"
              value={formValues.OldejHome}
              label="Medicine Name"
              name="OldejHome"
              required
              type="text"
              fullWidth
              variant="standard"
              onChange={handleInputChange}
            />
            <TextField
              margin="dense"
              value={formValues.notes}
              id="notes"
              name="notes"
              label="Notes"
              type="text"
              multiline
              rows={4}
              fullWidth
              variant="standard"
              onChange={handleInputChange}
            />
            <TextField
              value={formValues._id}
              id="_id"
              name="_id"
              label="_id"
              type="hidden"
              variant="standard"
              onChange={handleInputChange}
            />
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => {
                setFormValues({ OldejHome: '', notes: '', _id: '' })
                setOpen(false)
              }}
            >
              Cancel
            </Button>
            <LoadingButton variant="contained" type="submit" loadingPosition="start" loading={loading} startIcon={<SaveIcon />}>
              {menu._id === '' ? 'Save' : 'Update'}
            </LoadingButton>
          </DialogActions>
        </Box>
      </Dialog>
    </React.Fragment>
  )
}
