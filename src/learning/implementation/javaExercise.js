const beforeMethods = 'import java.util.Scanner;\npublic class Main {\n';

export const exerciseLineOffset = beforeMethods.split('\n').length - 1;

export function withJavaHarness(methods, harness) {
  return beforeMethods + methods + '\n' + harness;
}

export function withOperationCount(testCase) {
  return { ...testCase, input: testCase.input.split('\n').length + '\n' + testCase.input };
}
