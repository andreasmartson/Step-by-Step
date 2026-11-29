import type { Question } from '../../models/question';
import { renderBuild, renderChoice, renderListen, renderMatch, renderSpot, renderType } from './renderers';
import type { QuestionContext } from './types';

export const renderQuestion = (question: Question, ctx: QuestionContext): HTMLElement => {
  switch (question.kind) {
    case 'choice':
      return renderChoice(question, ctx);
    case 'type':
      return renderType(question, ctx);
    case 'build':
      return renderBuild(question, ctx);
    case 'listen':
      return renderListen(question, ctx);
    case 'match':
      return renderMatch(question, ctx);
    case 'spot':
      return renderSpot(question, ctx);
  }
};
