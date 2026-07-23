module.exports = function ({ types: t }) {
  const globalCheck = () =>
    t.memberExpression(
      t.identifier("globalThis"),
      t.identifier("__assertNoReactElementInWorkletClosure"),
    )

  const checkWorkletBeforeItIsReturned = workletName =>
    t.expressionStatement(
      t.logicalExpression(
        "&&",
        globalCheck(),
        t.callExpression(globalCheck(), [t.identifier(workletName)]),
      ),
    )

  const assignsWorkletHash = node =>
    t.isMemberExpression(node.left) &&
    t.isIdentifier(node.left.property, { name: "__workletHash" }) &&
    t.isIdentifier(node.left.object)

  return {
    name: "fail-when-a-worklet-captures-a-react-element",
    visitor: {
      Program: {
        exit(program) {
          program.traverse({
            AssignmentExpression(assignment) {
              const node = assignment.node
              if (!assignsWorkletHash(node) || node.hasWorkletCheck) return
              node.hasWorkletCheck = true

              const workletName = node.left.object.name
              const factory = assignment.getFunctionParent()
              if (!factory) return

              factory.traverse({
                ReturnStatement(returnStatement) {
                  const returnsThisWorklet = t.isIdentifier(
                    returnStatement.node.argument,
                    { name: workletName },
                  )
                  if (
                    !returnsThisWorklet ||
                    returnStatement.node.hasWorkletCheck
                  )
                    return
                  returnStatement.node.hasWorkletCheck = true
                  returnStatement.insertBefore(
                    checkWorkletBeforeItIsReturned(workletName),
                  )
                },
              })
            },
          })
        },
      },
    },
  }
}
