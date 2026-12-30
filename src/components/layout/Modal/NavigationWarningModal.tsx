import { type FC } from 'react'
import { type Blocker } from 'react-router'
import { useTranslation } from 'react-i18next'
import { BaseModal } from './BaseModal'
import { Button } from '../Button/BaseButton'

interface NavigationWarningModalProps {
  blocker: Blocker
  onConfirm?: () => void
}

const NavigationWarningModal: FC<NavigationWarningModalProps> = ({
  blocker,
  onConfirm
}) => {
  const { t } = useTranslation()

  return (
    <BaseModal
      isOpen={blocker.state === 'blocked'}
      // closing the modal (backdrop click) cancels the navigation
      onOpenChange={(isOpen) => {
        if (!isOpen && blocker.state === 'blocked') blocker.reset()
      }}
      title={t('ui.headings.navigateAway')}
      footerActions={() => (
        <>
          <Button
            onPress={() => {
              if (blocker.state === 'blocked') {
                onConfirm?.()
                blocker.proceed()
              }
            }}
          >
            {t('ui.buttonLabels.ok')}
          </Button>
          <Button
            variant="secondary"
            onPress={() => {
              if (blocker.state === 'blocked') blocker.reset()
            }}
          >
            {t('ui.buttonLabels.cancel')}
          </Button>
        </>
      )}
    >
      <p>{t('ui.headings.navigateAwayMsg')}</p>
    </BaseModal>
  )
}

export default NavigationWarningModal
