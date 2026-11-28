import { Alert, Button } from '@mantine/core';

export type ErrorMessageProps = {
  // `msg` que devolvió el back (por ejemplo `error.msg`).
  msg: string;
  // Si se pasa, muestra el botón "Reintentar".
  onRetry?: () => void;
};

export function ErrorMessage({ msg, onRetry }: ErrorMessageProps) {
  return (
    <Alert color="red" title={msg}>
      {onRetry && (
        <Button variant="light" color="red" size="xs" onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </Alert>
  );
}
