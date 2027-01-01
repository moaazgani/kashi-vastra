export function getCheckoutReturnTo(value: unknown): string | null {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('returnTo' in value) ||
    typeof value.returnTo !== 'string'
  ) {
    return null
  }

  const { returnTo } = value
  return (
    returnTo === '/profile' ||
    returnTo === '/checkout' ||
    returnTo === '/orders' ||
    /^\/checkout\?productId=[a-z0-9]+(?:-[a-z0-9]+)*$/.test(returnTo) ||
    /^\/checkout\/payment\/[0-9a-f-]{36}$/i.test(returnTo) ||
    /^\/order-placed\?orderId=[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      returnTo,
    )
  )
    ? returnTo
    : null
}
